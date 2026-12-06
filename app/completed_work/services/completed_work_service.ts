import CompletedWork from '#completed_work/models/completed_work'
import type { CreateCompletedWork, QueryParamsCompletedWork, UpdateCompletedWork } from '#completed_work/types/index'
import { OrderByEnums } from '#shared/enums/index'
import { normalizeToNumberArray } from '#shared/helpers/index'
import type { ModelPaginatorContract } from '@adonisjs/lucid/types/model'

export default class CompletedWorkService {
  static async getCompletedWorks(filters: QueryParamsCompletedWork): Promise<ModelPaginatorContract<CompletedWork>> {
    const {
      sort = 'dateCompletion',
      order = 'desc',
      page = 1,
      limit = 30,
      substation,
      dateStart,
      dateEnd,
      executor,
      typeWork,
      inControl
    } = filters
    const typeWorkIds = normalizeToNumberArray(typeWork)
    const works = await CompletedWork.query()
      .apply((scopes) => {
        scopes.withDetails()
        if (executor) scopes.byExecutor(executor)
        if (substation) scopes.bySubstation(substation)
        if (typeWorkIds) scopes.byTypeWorkIds(typeWorkIds)
        if (inControl) scopes.byControl(inControl)
      })
      .if(dateStart && dateEnd, query => query.whereBetween('dateCompletion', [dateStart!, dateEnd!]))
      .if(sort && order, query => query.orderBy(sort, OrderByEnums[order]))
      .paginate(page!, limit)

    return works
  }

  static async findById(id: number): Promise<CompletedWork> {
    const work = await CompletedWork.findOrFail(id)

    return work
  }

  static async findInfoById(id: number): Promise<CompletedWork> {
    const completedWork = await CompletedWork.query()
      .apply((scopes) => scopes.withDetails())
      .where('id', id)
      .firstOrFail()

    return completedWork
  }

  static async create(data: CreateCompletedWork): Promise<CompletedWork> {
    const completedWork = await CompletedWork.create(data)

    return completedWork
  }

  static async update(id: number, data: UpdateCompletedWork): Promise<CompletedWork> {
    const completedWork = await CompletedWork.findOrFail(id)
    const updCompletedWork = await completedWork.merge(data).save()

    return updCompletedWork
  }

  static async delete(id: number): Promise<void> {
    const completedWork = await CompletedWork.findOrFail(id)

    await completedWork.delete()

    return
  }
}
