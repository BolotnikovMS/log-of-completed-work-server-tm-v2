import Defect from '#defect/models/defect'
import type { CreateClosesDefect, CreateDefect, QueryParamsDefect, UpdateDefect } from '#defect/types/defect_category'
import type { ModelPaginatorContract } from '@adonisjs/lucid/types/model'
import { DateTime } from 'luxon'

export default class DefectService {
  static #parseUserDate(dateString: string): DateTime {
    let date = DateTime.fromISO(dateString, { zone: 'utc' })

    if (!date.isValid) {
      date = DateTime.fromFormat(dateString, 'dd.MM.yyyy HH:mm:ss', { zone: 'utc' })
    }

    if (!date.isValid) {
      throw new Error(`Некорректный формат даты: ${dateString}`)
    }

    if (!dateString.includes(':')) {
      date = date.startOf('day')
    }

    return date.setZone('utc', { keepLocalTime: false })
  }

  static async getDefects(filters: QueryParamsDefect): Promise<ModelPaginatorContract<Defect>> {
    const { limit, page, substation, status, category, sort = 'status', order = 'desc' } = filters
    const defects = await Defect.query()
      .apply((scopes) => {
        scopes.withDetails()
        if (substation) scopes.bySubstation(substation)
        if (status) scopes.byStatus(status)
        if (category) scopes.byCategory(category)
      })
      .orderBy(sort, order)
      .paginate(page!, limit)

    return defects
  }

  static async findById(id: number): Promise<Defect> {
    const defect = await Defect.findOrFail(id)

    return defect
  }

  static async findInfoById(id: number): Promise<Defect> {
    const defectInfo = await Defect.findOrFail(id)

    await defectInfo.load('author', (query) => {
      query.select('id', 'name', 'surname', 'patronymic')
    })
    await defectInfo.load('authorResolved', (query) => {
      query.select('id', 'name', 'surname', 'patronymic')
    })
    await defectInfo.load('substation', (query) => {
      query
        .select('voltageClassesId', 'name', 'objectTypeId')
        .preload('voltage_class', (query) => {
          query.select('name')
        })
        .preload('object_type', (query) => {
          query.select('shortName')
        })
    })

    return defectInfo
  }

  static async createDefect(data: CreateDefect): Promise<Defect> {
    const defect = await Defect.create(data)

    return defect
  }

  static async updateDefect(id: number, data: UpdateDefect): Promise<Defect> {
    const defect = await Defect.findOrFail(id)
    const title = data.description?.slice(0, 30).trim()
    const updDefect = await defect.merge({ ...data, title: title }).save()

    return updDefect
  }

  static async createCloses(id: number, data: CreateClosesDefect): Promise<Defect> {
    const defect = await Defect.findOrFail(id)
    let resolvedAt: DateTime | null = null

    if (data.resolvedAt) {
      resolvedAt = this.#parseUserDate(data.resolvedAt)
    }

    const updDefect = await defect.merge({ ...data, resolvedAt: resolvedAt }).save()

    return updDefect
  }

  static async delete(id: number): Promise<void> {
    const defect = await Defect.findOrFail(id)

    await defect.delete()

    return
  }
}
