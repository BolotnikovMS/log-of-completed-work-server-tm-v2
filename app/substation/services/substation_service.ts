import { normalizeToNumberArray } from '#shared/helpers/index'
import Substation from '#substation/models/substation'
import type { CreateSubstation, KeyDefectSubstation, QueryParamsSubstation, UpdateNoteSubstation, UpdateSubstation } from '#substation/types/index'
import type { ModelPaginatorContract } from '@adonisjs/lucid/types/model'

export default class SubstationService {
  static async getSubstations(
    filters?: QueryParamsSubstation,
    districtId?: number,
  ): Promise<ModelPaginatorContract<Substation>> {
    const districtValue = districtId || filters?.district
    const typeKpIds = normalizeToNumberArray(filters?.typeKp)
    const headControllerIds = normalizeToNumberArray(filters?.headController)
    const substations = await Substation.query()
      .apply((scopes) => {
        scopes.withInfo()
        if (districtValue) scopes.byDistrict(districtValue)
        if (filters?.search) scopes.search(filters.search)
        if (filters?.objectType) scopes.byObjectType(filters.objectType)
      })
      .if(filters?.channelType || filters?.channelCategory, (query) => {
        query.whereHas('channels', query => {
          if (filters?.channelType) query.where('channelTypeId', '=', filters?.channelType)
          if (filters?.channelCategory) query.where('channelCategoryId', '=', filters?.channelCategory)
        })
      })
      .if(typeKpIds?.length || headControllerIds?.length, (query) => {
        query.whereHas('telemechanics_device', (query) => {
          if (typeKpIds?.length) query.whereIn('typeKpId', typeKpIds)
          if (headControllerIds?.length) query.whereIn('headControllerId', headControllerIds)
        })
      })
      .if(filters?.sort && filters?.order, (query) => query.orderBy(filters?.sort!, filters?.order!))
      .preload('telemechanics_device', query => {
        query
          .select('id', 'typeKpId', 'headControllerId', 'controllerFirmwareVersion', 'note')
          .preload('type_kp', query => query.select('id', 'name'))
          .preload('head_controller', query => query.select('id', 'name'))
          .if(typeKpIds?.length || headControllerIds?.length, query => {
            if (typeKpIds?.length) query.whereIn('typeKpId', typeKpIds)
            if (headControllerIds?.length) query.whereIn('headControllerId', headControllerIds)
          })
      })
      .paginate(filters?.page!, filters?.limit)

    return substations
  }

  static async findById(id: number): Promise<Substation> {
    const substation = await Substation.findOrFail(id)

    return substation
  }

  static async getInfo(id: number): Promise<{ substation: Substation, numberCompletedWorks: number }> {
    const substation = await Substation.query()
      .apply((scopes) => scopes.withInfo())
      .preload('telemechanics_device', (query) => {
        query
          .preload('type_kp', (query) => query.select('name'))
          .preload('head_controller', (query) => query.select('name'))
      })
      .withCount('works', (query) => query.count('*').as('numberCompletedWorks'))
      .where('id', id)
      .firstOrFail()

    return { substation, numberCompletedWorks: substation.$extras.numberCompletedWorks }
  }

  static async create(data: CreateSubstation): Promise<Substation> {
    const substation = await Substation.create(data)

    return substation
  }

  static async update(id: number, data: UpdateSubstation): Promise<Substation> {
    const substation = await Substation.findOrFail(id)
    const updSubstation = await substation.merge(data).save()

    return updSubstation
  }

  static async updateNote(id: number, data: UpdateNoteSubstation): Promise<Substation> {
    const substation = await Substation.findOrFail(id)
    const updSubstation = await substation.merge(data).save()

    return updSubstation
  }

  static async delete(id: number): Promise<void> {
    const substation = await Substation.findOrFail(id)

    await substation.related('works').query().delete()
    await substation.delete()

    return
  }

  static async updateKeyDefect(id: number, data: KeyDefectSubstation): Promise<Substation> {
    const substation = await Substation.findOrFail(id)
    const updSubstation = await substation.merge(data).save()

    return updSubstation
  }
}
