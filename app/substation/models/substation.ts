import { Channel } from '#channel/index'
import { CompletedWork } from '#completed_work/index'
import { District } from '#district/index'
import { File } from '#file/index'
import { ObjectType } from '#object_type/index'
import { replacementEscapeSymbols } from '#shared/helpers/index'
import { TelemechanicsDevice } from '#telemechanic_device/index'
import { VoltageClass } from '#voltage_class/index'
import { BaseModel, belongsTo, column, computed, hasMany, scope } from '@adonisjs/lucid/orm'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'

type SubstationQuery = ModelQueryBuilderContract<typeof Substation>

export default class Substation extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column({
    consume: (value: string): boolean => Boolean(value),
  })
  declare active: boolean

  @column()
  declare districtId: number

  @column()
  declare voltageClassesId: number

  @column()
  declare objectTypeId: number

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value)
  })
  declare name: string

  @column()
  declare nameSearch: string

  @column({
    consume: (value: string): boolean => Boolean(value),
  })
  declare rdu: boolean

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value),
  })
  declare note: string | null

  @column()
  declare keyDefectSubstation: number | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @computed()
  get fullNameSubstation() {
    return `${this.object_type?.shortName} ${this.voltage_class?.name} кВ ${this.name}`
  }

  @hasMany(() => CompletedWork)
  declare works: HasMany<typeof CompletedWork>

  @belongsTo(() => District)
  declare district: BelongsTo<typeof District>

  @belongsTo(() => VoltageClass, {
    localKey: 'id',
    foreignKey: 'voltageClassesId',
  })
  declare voltage_class: BelongsTo<typeof VoltageClass>

  @hasMany(() => TelemechanicsDevice)
  declare telemechanics_device: HasMany<typeof TelemechanicsDevice>

  @hasMany(() => File, {
    onQuery: (query) => query.where('type_file', '=', 'photo_ps'),
  })
  declare files_photos_ps: HasMany<typeof File>

  @hasMany(() => File, {
    onQuery: (query) => query.where('type_file', '=', 'backup'),
  })
  declare files_backups: HasMany<typeof File>

  @hasMany(() => File, {
    onQuery: (query) => query.where('type_file', '=', 'other_files'),
  })
  declare other_files: HasMany<typeof File>

  @hasMany(() => Channel)
  declare channels: HasMany<typeof Channel>

  @belongsTo(() => ObjectType)
  declare object_type: BelongsTo<typeof ObjectType>

  static byDistrict = scope((queryScope, districtId: number) => {
    const query = queryScope as SubstationQuery

    query.where('district_id', '=', districtId)
  })

  static search = scope((queryScope, search: string) => {
    const query = queryScope as SubstationQuery

    query.whereLike('nameSearch', `%${search}%`)
  })

  static byObjectType = scope((queryScope, objectTypeId: number) => {
    const query = queryScope as SubstationQuery

    query.where('object_type_id', '=', objectTypeId)
  })

  static withClassifiersShort = scope((queryScope: SubstationQuery) => {
    queryScope
      .select('name', 'voltageClassesId', 'objectTypeId')
      .preload('voltage_class', (query) => query.select('name'))
      .preload('object_type', (query) => query.select('shortName'))
  })

  static withInfo = scope((queryScope: SubstationQuery) => {
    queryScope
      .preload('voltage_class', (query) => query.select('name'))
      .preload('object_type', (query) => query.select('shortName'))
      .preload('district', (query) => query.select('name'))
      .preload('channels', (query) => {
        query
          .select('id', 'channelCategoryId', 'channelTypeId', 'channelEquipmentId', 'gsmId', 'ipAddress')
          .preload('channel_category')
          .preload('channel_type', query => query.select('name'))
          .preload('channel_equipment')
          .preload('gsm_operator', query => query.select('name'))
          .orderBy('channel_category_id', 'asc')
      })
  })
}
