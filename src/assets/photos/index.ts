import type { StaticImageData } from 'next/image'
import type { PhotoKey } from '@/lib/content'
import grinder from './grinder.jpg'
import labMetallurgical from './lab-metallurgical.jpg'
import officeBuilding from './office-building.jpg'
import partBldc from './part-bldc.jpg'
import partEngineShaft from './part-engine-shaft.jpg'
import partFlange from './part-flange.jpg'
import partFuelConnector from './part-fuel-connector.jpg'
import partFuelManifold from './part-fuel-manifold.jpg'
import partHousing from './part-housing.jpg'
import partInjectorNut from './part-injector-nut.jpg'
import partMicroscope from './part-microscope.jpg'
import partPumpShaft from './part-pump-shaft.jpg'
import partShockRods from './part-shock-rods.jpg'
import partSplineShaft from './part-spline-shaft.jpg'
import partSubassembly from './part-subassembly.jpg'
import partTopMount from './part-top-mount.jpg'
import qualityArea from './quality-area.jpg'
import qualityCmm from './quality-cmm.jpg'
import qualityContracer from './quality-contracer.jpg'
import qualityLab from './quality-lab.jpg'
import shopBenches from './shop-benches.jpg'
import shopMachinists from './shop-machinists.jpg'
import shopTurningBay from './shop-turning-bay.jpg'
import vmc from './vmc.jpg'
import depthQualityArea from './depth/quality-area.png'
import depthShopBenches from './depth/shop-benches.png'
import depthShopMachinists from './depth/shop-machinists.png'
import depthShopTurningBay from './depth/shop-turning-bay.png'
import depthVmc from './depth/vmc.png'

/**
 * Rotadyne's own photographs: three supplied for the website and the rest taken from the
 * company presentation of September 2026. Each was upscaled and cleaned with a
 * super-resolution model, colour-corrected and cropped; the products were cut out and set
 * on one studio backdrop. Full-size originals would still look sharper.
 */
export const photos: Record<PhotoKey, StaticImageData> = {
  shopMachinists,
  shopBenches,
  shopTurningBay,
  grinder,
  vmc,
  qualityCmm,
  qualityContracer,
  qualityLab,
  qualityArea,
  labMetallurgical,
  officeBuilding,
  partEngineShaft,
  partFuelConnector,
  partMicroscope,
  partSubassembly,
  partTopMount,
  partHousing,
  partShockRods,
  partPumpShaft,
  partSplineShaft,
  partBldc,
  partInjectorNut,
  partFuelManifold,
  partFlange,
}

/**
 * Depth maps for the photographs that move like film: white is near, black is far.
 * Estimated from each photograph with Depth Anything V2 (Small).
 */
export const depths = {
  shopMachinists: depthShopMachinists,
  shopBenches: depthShopBenches,
  shopTurningBay: depthShopTurningBay,
  vmc: depthVmc,
  qualityArea: depthQualityArea,
} satisfies Partial<Record<PhotoKey, StaticImageData>>
