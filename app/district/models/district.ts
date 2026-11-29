import { replacementEscapeSymbols } from '#shared/helpers/index'
import { Substation } from '#substation/index'
import { BaseModel, column, hasMany, scope } from '@adonisjs/lucid/orm'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'

type DistrictQuery = ModelQueryBuilderContract<typeof District>

export default class District extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value),
  })
  declare name: string

  @column({
    consume: (value: string): string | null => replacementEscapeSymbols(value),
  })
  declare shortName: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @hasMany(() => Substation)
  declare substations: HasMany<typeof Substation>

  static search = scope((queryScope, term: string) => {
    const query = queryScope as DistrictQuery
    const normalized = term.trim().toLowerCase().replaceAll('%', '\\%').replaceAll('_', '\\_')

    query.whereLike('name', `%${normalized}%`)
  })
}
