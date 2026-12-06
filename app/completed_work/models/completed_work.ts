import { replacementEscapeSymbols } from '#shared/helpers/index'
import { Substation } from '#substation/index'
import { TypeWork } from '#type_work/index'
import { User } from '#user/index'
import { BaseModel, belongsTo, column, scope } from '@adonisjs/lucid/orm'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'

type CompletedWorkQuery = ModelQueryBuilderContract<typeof CompletedWork>

export default class CompletedWork extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare substationId: number

  @column()
  declare workProducerId: number

  @column()
  declare typeWorkId: number

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value),
  })
  declare description: string

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value),
  })
  declare note: string | null

  // @column()
  // declare dateCompletion: DateTime
  @column({
    prepare: (value: string): string => DateTime.fromISO(value.split('T')[0]).toFormat('yyyy-MM-dd')
  })
  declare dateCompletion: string

  @column({
    consume: (value: string): boolean => Boolean(value),
  })
  declare inControl: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // @computed()
  // get shortText() {
  //   return string.truncate(this.description, 90, { completeWords: true })
  // }

  @belongsTo(() => Substation)
  declare substation: BelongsTo<typeof Substation>

  @belongsTo(() => User, {
    localKey: 'id',
    foreignKey: 'workProducerId',
  })
  declare work_producer: BelongsTo<typeof User>

  @belongsTo(() => User)
  declare author: BelongsTo<typeof User>

  @belongsTo(() => TypeWork, {
    localKey: 'id',
    foreignKey: 'typeWorkId'
  })
  declare type_work: BelongsTo<typeof TypeWork>

  static byExecutor = scope((queryScope, workProducerId: number) => {
    const query = queryScope as CompletedWorkQuery

    query.where('workProducerId', '=', workProducerId)
  })

  static bySubstation = scope((queryScope, substationId: number) => {
    const query = queryScope as CompletedWorkQuery

    query.where('substationId', '=', substationId)
  })

  static byTypeWorkIds = scope((queryScope, typeWorkIds: number[]) => {
    const query = queryScope as CompletedWorkQuery

    query.whereIn('typeWorkId', typeWorkIds)
  })

  static byControl = scope((queryScope, inControl: boolean) => {
    const query = queryScope as CompletedWorkQuery

    query.where('inControl', inControl)
  })

  static withDetails = scope((queryScope: CompletedWorkQuery) => {
    queryScope
      .preload('substation', query => query.apply((scopes) => scopes.withClassifiersShort()))
      .preload('work_producer', (query) => query.apply((scopes) => scopes.withShortInfo()))
      .preload('author', (query) => query.apply((scopes) => scopes.withShortInfo()))
      .preload('type_work', (query) => query.select('name'))
  })
}
