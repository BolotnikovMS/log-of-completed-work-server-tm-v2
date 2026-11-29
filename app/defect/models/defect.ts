import type { DefectCategory, DefectStatus } from '#defect/types/defect_category'
import { makeTitle, replacementEscapeSymbols } from '#shared/helpers/index'
import { Substation } from '#substation/index'
import { User } from '#user/index'
import { BaseModel, beforeSave, belongsTo, column, scope } from '@adonisjs/lucid/orm'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'

type DefectQuery = ModelQueryBuilderContract<typeof Defect>

export default class Defect extends BaseModel {
  @beforeSave()
  static syncTitle(defect: Defect) {
    if (defect.description) defect.title = makeTitle(defect.description)
  }

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare substationId: number

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value),
  })
  declare title: string

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value),
  })
  declare description: string

  @column()
  declare category: DefectCategory

  @column()
  declare status: DefectStatus

  @column()
  declare userIdResolved: number | null

  @column()
  declare resolution: string | null

  @column.dateTime()
  declare resolvedAt: DateTime | null

  @column.dateTime({
    autoCreate: true,
  })
  declare createdAt: DateTime

  @column.dateTime({
    autoCreate: true,
    autoUpdate: true,
  })
  declare updatedAt: DateTime

  @belongsTo(() => Substation)
  declare substation: BelongsTo<typeof Substation>

  @belongsTo(() => User)
  declare author: BelongsTo<typeof User>

  @belongsTo(() => User, {
    foreignKey: 'userIdResolved',
    localKey: 'id'
  })
  declare authorResolved: BelongsTo<typeof User>

  static withDetails = scope((query: DefectQuery) => {
    query
      .preload('substation', (q) => {
        q
          .select('voltageClassesId', 'name', 'objectTypeId')
          .preload('voltage_class', (q) => {
            q.select('name')
          })
          .preload('object_type', (q) => {
            q.select('shortName')
          })
      })
      .preload('author', (q) => q.select('id', 'name', 'surname', 'patronymic'))
      .preload('authorResolved', (q) => q.select('id', 'name', 'surname', 'patronymic'))
  })

  static bySubstation = scope((queryScope, substationId: number) => {
    const query = queryScope as DefectQuery

    query.where('substationId', '=', substationId)
  })

  static byStatus = scope((queryScope, status: DefectStatus) => {
    const query = queryScope as DefectQuery

    query.where('status', '=', status)
  })

  static byCategory = scope((queryScope, category: string) => {
    const query = queryScope as DefectQuery

    query.where('category', '=', category)
  })
}
