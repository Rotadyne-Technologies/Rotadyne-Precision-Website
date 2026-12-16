#!/usr/bin/env bash
# Publishes the website on AWS. Run by .github/workflows/deploy-aws.yml after `npm run build:aws`,
# or by hand from a computer that is signed in to AWS (`aws configure`): then no key is stored in
# GitHub. Safe to run again: each step updates what is there.
#
#   npm run build:aws && bash scripts/deploy-aws.sh
#
# DNS kept at Squarespace instead (no Route 53 zone): skip steps 1-3 and add the records there by hand.
#
#   SITE_URL=https://www.rotadyneprecision.com npm run build:aws
#   EXTERNAL_DNS=1 CERTIFICATE_ARN=<issued us-east-1 certificate, or empty> bash scripts/deploy-aws.sh
#
#   1. DNS zone (Route 53)                     stack rotadyne-dns          us-east-1
#   2. Stops here until the domain uses the zone's name servers (set once at the registrar)
#   3. HTTPS certificate (Certificate Manager) stack rotadyne-certificate  us-east-1
#   4. Site, enquiry form and DNS records      stack rotadyne-site         ap-south-1
#   5. Uploads the enquiry function and the pages, then refreshes CloudFront
set -euo pipefail

DOMAIN="${DOMAIN:-rotadyneprecision.com}"
SITE_REGION="${SITE_REGION:-ap-south-1}"
PREFIX="${STACK_PREFIX:-rotadyne}"
SUMMARY="${GITHUB_STEP_SUMMARY:-/dev/null}"

note() { printf '%s\n' "$*" | tee -a "$SUMMARY"; }
output() {
  aws cloudformation describe-stacks --region "$1" --stack-name "$2" \
    --query "Stacks[0].Outputs[?OutputKey=='$3'].OutputValue" --output text
}
deploy() {
  local region=$1 stack=$2 template=$3
  shift 3
  echo "::group::Stack $stack ($region)"
  aws cloudformation deploy --region "$region" --stack-name "$stack" --template-file "$template" \
    --no-fail-on-empty-changeset "$@"
  echo "::endgroup::"
}

for file in out/index.html dist/aws/enquiry.zip dist/aws/site.yml; do
  [ -f "$file" ] || { echo "$file is missing: run npm run build:aws first." >&2; exit 1; }
done

if [ "${EXTERNAL_DNS:-}" = 1 ]; then
  ZONE_ID=''
  CERTIFICATE="${CERTIFICATE_ARN:-}"
else
# 1. DNS zone
deploy us-east-1 "$PREFIX-dns" aws/dns.yml --parameter-overrides "DomainName=$DOMAIN"
ZONE_ID=$(output us-east-1 "$PREFIX-dns" ZoneId)
NAME_SERVERS=$(output us-east-1 "$PREFIX-dns" NameServers)

# 2. Does the domain use the zone's name servers yet? Asks the domain's registry (RDAP), which
#    shows a change within minutes, unlike DNS caches.
normalise() { tr '[:upper:]' '[:lower:]' | sed 's/\.$//' | sort; }
want=$(tr ',' '\n' <<<"$NAME_SERVERS" | normalise)
have=$(curl -fsS "https://rdap.verisign.com/${DOMAIN##*.}/v1/domain/$DOMAIN" \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{for(const n of JSON.parse(s).nameservers||[])console.log(n.ldhName)})' \
  | normalise || true)
if [ "$want" != "$have" ]; then
  note "## One step left: point $DOMAIN at AWS"
  note ""
  note "At Squarespace, open Domains → $DOMAIN → DNS → Domain nameservers, choose **Use custom nameservers**"
  note "and enter these four, replacing the Squarespace ones:"
  note ""
  while read -r ns; do note "- \`$ns\`"; done <<<"$want"
  note ""
  note "Then run this workflow again: Actions → Deploy to AWS → Run workflow. The change usually reaches"
  note "the .com registry within an hour."
  echo "::warning::$DOMAIN does not use the AWS name servers yet. The run summary lists the four to enter at Squarespace."
  exit 0
fi
echo "$DOMAIN uses the AWS name servers."

# 3. Certificate (waits until AWS has checked the domain and issued it)
deploy us-east-1 "$PREFIX-certificate" aws/certificate.yml --parameter-overrides "DomainName=$DOMAIN" "ZoneId=$ZONE_ID"
CERTIFICATE=$(output us-east-1 "$PREFIX-certificate" CertificateArn)
fi

# 4. Site, enquiry form and DNS records
deploy "$SITE_REGION" "$PREFIX-site" dist/aws/site.yml --capabilities CAPABILITY_IAM \
  --parameter-overrides "DomainName=$DOMAIN" "ZoneId=$ZONE_ID" "CertificateArn=$CERTIFICATE"
BUCKET=$(output "$SITE_REGION" "$PREFIX-site" SiteBucket)
DISTRIBUTION=$(output "$SITE_REGION" "$PREFIX-site" DistributionId)
CLOUDFRONT=$(output "$SITE_REGION" "$PREFIX-site" DistributionDomainName)
FUNCTION=$(output "$SITE_REGION" "$PREFIX-site" EnquiryFunction)

# 5. The enquiry function
aws lambda update-function-code --region "$SITE_REGION" --function-name "$FUNCTION" \
  --zip-file fileb://dist/aws/enquiry.zip --query 'LastUpdateStatus' --output text
aws lambda wait function-updated-v2 --region "$SITE_REGION" --function-name "$FUNCTION"

# The pages. Files under _next/static have a fingerprint in their names and never change; earlier
# versions are kept so a visitor with an older page open can still load its files.
s3="s3://$BUCKET"
aws s3 sync out/_next/static "$s3/_next/static" --only-show-errors \
  --cache-control 'public, max-age=31536000, immutable'
aws s3 sync out "$s3" --delete --only-show-errors \
  --exclude '*' --include '*.html' --include '*.txt' --exclude '_next/static/*' \
  --cache-control 'public, max-age=0, s-maxage=86400, must-revalidate'
aws s3 sync out "$s3" --delete --only-show-errors \
  --exclude '*.html' --exclude '*.txt' --exclude '_next/static/*' --exclude 'opengraph-image' \
  --cache-control 'public, max-age=86400'
aws s3 cp out/opengraph-image "$s3/opengraph-image" --only-show-errors \
  --content-type image/png --cache-control 'public, max-age=86400'
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION" --paths '/*' \
  --query 'Invalidation.Id' --output text

# Check
status=$(curl -s -o /dev/null -w '%{http_code}' "https://$CLOUDFRONT/" || true)
live=$(curl -s -o /dev/null -w '%{http_code}' "https://$DOMAIN/" || true)
note "## Published"
note ""
note "- Website: https://$DOMAIN (answered $live; CloudFront answered $status)"
note "- CloudFront distribution: \`$DISTRIBUTION\`, enquiry copies in the S3 bucket \`$(output "$SITE_REGION" "$PREFIX-site" EnquiryBucket)\`"
verified=$(aws sesv2 get-email-identity --region "$SITE_REGION" --email-identity info@rotadynetools.com \
  --query 'VerifiedForSendingStatus' --output text 2>/dev/null || echo unknown)
if [ "$verified" != "True" ]; then
  note "- **Enquiry email is not confirmed yet.** AWS has emailed info@rotadynetools.com a link to confirm"
  note "  the address. Click it once; until then the form offers to send enquiries by email instead."
  echo "::warning::Click the AWS confirmation link sent to info@rotadynetools.com so the quote form can send enquiries."
fi
