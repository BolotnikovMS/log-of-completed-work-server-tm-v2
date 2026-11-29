import { Substation } from '#substation/index'
import { User } from '#user/index'
import { BaseModel, belongsTo, column, scope } from '@adonisjs/lucid/orm'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'

type FileQuery = ModelQueryBuilderContract<typeof File>

export default class File extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare substationId: number

  @column()
  declare filePath: string

  @column()
  declare clientName: string

  @column()
  declare typeFile: string

  @column()
  declare extname: string

  @column()
  declare size: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => Substation)
  declare substation: BelongsTo<typeof Substation>

  @belongsTo(() => User)
  declare author: BelongsTo<typeof User>

  static bySubstation = scope((queryScope, substationId: number) => {
    const query = queryScope as FileQuery

    query.where('substationId', '=', substationId)
  })

  static byTypeFile = scope((queryScope, typeFile: string) => {
    const query = queryScope as FileQuery

    query.where('type_file', '=', typeFile)
  })
}
