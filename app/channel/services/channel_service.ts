import Channel from '#channel/models/channel'
import type { CreateChannel, QueryParamsChannel, UpdateChannel } from '#channel/types/index'
import type { ModelPaginatorContract } from '@adonisjs/lucid/types/model'

export default class ChannelService {
  static async getChannels(filters: QueryParamsChannel): Promise<ModelPaginatorContract<Channel>> {
    const { sort = 'substationId', order = 'asc', page, limit, substation, channelType, channelCategory } = filters
    const channels = await Channel.query()
      .apply((scopes) => {
        scopes.withDetails()
        if (substation) scopes.bySubstation(substation)
        if (channelType) scopes.byChannelType(channelType)
        if (channelCategory) scopes.byChannelCategory(channelCategory)
      })
      .if(sort && order, (query) => query.orderBy(sort, order))
      .paginate(page!, limit)

    return channels
  }

  static async findById(id: number): Promise<Channel> {
    const channel = await Channel.findOrFail(id)

    return channel
  }

  static async getInfo(id: number): Promise<Channel> {
    const channel = await Channel.query()
      .apply((scopes) => scopes.withDetails())
      .where('id', id)
      .firstOrFail()

    return channel
  }

  static async create(data: CreateChannel): Promise<Channel> {
    const channel = await Channel.create(data)

    return channel
  }

  static async update(id: number, data: UpdateChannel): Promise<Channel> {
    const channel = await Channel.findOrFail(id)
    const updChannel = await channel.merge(data).save()

    return updChannel
  }

  static async deleteChannel(id: number): Promise<void> {
    const channel = await Channel.findOrFail(id)

    await channel.delete()

    return
  }
}
