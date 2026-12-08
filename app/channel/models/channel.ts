import { ChannelCategory } from '#channel_category/index'
import ChannelType from '#channel_type/models/channel_type'
import ChannelingEquipment from '#channeling_equipment/models/channeling_equipment'
import GsmOperator from '#gsm_operator/models/gsm_operator'
import { replacementEscapeSymbols } from '#shared/helpers/replacement_escape_symbols'
import Substation from '#substation/models/substation'
import { BaseModel, belongsTo, column, scope } from '@adonisjs/lucid/orm'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'

type ChannelQuery = ModelQueryBuilderContract<typeof Channel>

export default class Channel extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare substationId: number

  @column()
  declare channelCategoryId: number

  @column()
  declare channelTypeId: number

  @column()
  declare channelEquipmentId: number | null

  @column()
  declare gsmId: number | null

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value),
  })
  declare ipAddress: string | null

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value),
  })
  declare note: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => Substation)
  declare substation: BelongsTo<typeof Substation>

  @belongsTo(() => ChannelCategory)
  declare channel_category: BelongsTo<typeof ChannelCategory>

  @belongsTo(() => ChannelType)
  declare channel_type: BelongsTo<typeof ChannelType>

  @belongsTo(() => ChannelingEquipment, {
    foreignKey: 'channelEquipmentId'
  })
  declare channel_equipment: BelongsTo<typeof ChannelingEquipment>

  @belongsTo(() => GsmOperator, {
    foreignKey: 'gsmId'
  })
  declare gsm_operator: BelongsTo<typeof GsmOperator>

  static bySubstation = scope((queryScope, substationId: number) => {
    const query = queryScope as ChannelQuery

    query.where('substationId', '=', substationId)
  })

  static byChannelType = scope((queryScope, channelTypeId: number) => {
    const query = queryScope as ChannelQuery

    query.where('channelTypeId', '=', channelTypeId)
  })

  static byChannelCategory = scope((queryScope, channelCategoryId: number) => {
    const query = queryScope as ChannelQuery

    query.where('channelCategoryId', '=', channelCategoryId)
  })

  static withDetails = scope((queryScope: ChannelQuery) => {
    queryScope
      .preload('substation', (query) => query.apply((s) => s.withClassifiersShort()))
      .preload('channel_category', (query) => query.select('shortName'))
      .preload('channel_type', (query) => query.select('name'))
      .preload('channel_equipment', (query) => query.select('name'))
      .preload('gsm_operator', (query) => query.select('name'))
  })

  static withDetailsInSubstation = scope((queryScope: ChannelQuery) => {
    queryScope
      .select('id', 'channelCategoryId', 'channelTypeId', 'channelEquipmentId', 'gsmId', 'ipAddress')
      .preload('channel_category')
      .preload('channel_type', (query) => query.select('name'))
      .preload('channel_equipment', (query) => query.select('name'))
      .preload('gsm_operator', (query) => query.select('name'))
      .orderBy('channel_category_id', 'asc')
  })
}
