/**
 * Entry point of the enquiry Lambda function (bundled by scripts/build-aws.mjs; the AWS SDK comes
 * with the Lambda Node.js runtime). The logic is in core.ts; this file connects it to AWS:
 * DynamoDB for the rate limit, S3 for private copies, Amazon SES for the email.
 * Settings come from the function's environment, set in aws/site.yml.
 */
import { DynamoDBClient, UpdateItemCommand } from '@aws-sdk/client-dynamodb'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2'
import { createHandler, emailFromEnv, siteFromEnv } from './core.ts'

const env = process.env
const dynamo = new DynamoDBClient({})
const s3 = new S3Client({})
const ses = new SESv2Client({})

export const handler = createHandler({
  site: siteFromEnv(env),
  email: emailFromEnv(env),

  async count(key, limit, windowSeconds, now) {
    if (!env.RATE_TABLE) return true
    const window = Math.floor(now.getTime() / 1000 / windowSeconds)
    try {
      await dynamo.send(
        new UpdateItemCommand({
          TableName: env.RATE_TABLE,
          Key: { pk: { S: `${key}#${windowSeconds}#${window}` } },
          UpdateExpression: 'ADD hits :one SET expires_at = :expires',
          ConditionExpression: 'attribute_not_exists(hits) OR hits < :limit',
          ExpressionAttributeValues: {
            ':one': { N: '1' },
            ':limit': { N: String(limit) },
            // DynamoDB deletes the counter an hour after its window ends.
            ':expires': { N: String((window + 1) * windowSeconds + 3600) },
          },
        }),
      )
      return true
    } catch (error) {
      if (error instanceof Error && error.name === 'ConditionalCheckFailedException') return false
      throw error
    }
  },

  async store(key, body, contentType) {
    if (!env.ENQUIRY_BUCKET) throw new Error('ENQUIRY_BUCKET is not set')
    await s3.send(new PutObjectCommand({ Bucket: env.ENQUIRY_BUCKET, Key: key, Body: body, ContentType: contentType }))
  },

  async send(raw, from, to) {
    await ses.send(
      new SendEmailCommand({ FromEmailAddress: from, Destination: { ToAddresses: to }, Content: { Raw: { Data: raw } } }),
    )
  },
})
