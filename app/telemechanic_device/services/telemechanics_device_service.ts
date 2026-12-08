import type { BaseQueryParams } from '#shared/types/index'
import TelemechanicsDevice from '#telemechanic_device/models/telemechanics_device'
import type { CreateTelemechanicsDevice, UpdateTelemechanicsDevice } from '#telemechanic_device/types/telemechanics_device'
import type { ModelPaginatorContract } from '@adonisjs/lucid/types/model'

export class TelemechanicsDeviceService {
  static async findAll(filters: BaseQueryParams): Promise<ModelPaginatorContract<TelemechanicsDevice>> {
    const { page, limit, sort = 'substationId', order = 'asc' } = filters
    const telemechanicsDevices = await TelemechanicsDevice.query()
      .apply((scopes) => scopes.withInfo())
      .orderBy(sort, order)
      .paginate(page!, limit)

    return telemechanicsDevices
  }

  static async findById(id: number): Promise<TelemechanicsDevice> {
    const telemechanicsDevice = await TelemechanicsDevice.findOrFail(id)

    return telemechanicsDevice
  }

  static async findInfoById(id: number) {
    const telemechanicsDevice = await TelemechanicsDevice.query()
      .apply((scopes) => scopes.withInfo())
      .where('id', id)
      .firstOrFail()

    return telemechanicsDevice
  }

  static async create(data: CreateTelemechanicsDevice): Promise<TelemechanicsDevice> {
    const telemechanicsDevice = await TelemechanicsDevice.create(data)

    return telemechanicsDevice
  }

  static async update(id: number, data: UpdateTelemechanicsDevice): Promise<TelemechanicsDevice> {
    const telemechanicsDevice = await TelemechanicsDevice.findOrFail(id)
    const updTelemechanicsDevice = await telemechanicsDevice.merge(data).save()

    return updTelemechanicsDevice
  }

  static async delete(id: number): Promise<void> {
    const telemechanicsDevice = await TelemechanicsDevice.findOrFail(id)

    await telemechanicsDevice.delete()

    return
  }
}
