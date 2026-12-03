package com.venicemarathon.com.venicemarathon.database

import org.jetbrains.exposed.sql.Column
import org.jetbrains.exposed.sql.ColumnType
import org.jetbrains.exposed.sql.Table
import org.postgresql.util.PGobject

/** Colonnes texte avec un type PostgreSQL spécifique (CITEXT, INET). */
class PgTextColumnType(private val pgType: String) : ColumnType<String>() {
    override fun sqlType(): String = pgType

    override fun valueFromDB(value: Any): String =
        if (value is PGobject) value.value.orEmpty() else value.toString()

    override fun notNullValueToDB(value: String): Any = PGobject().also {
        it.type = pgType
        it.value = value
    }
}

fun Table.citext(name: String): Column<String> = registerColumn(name, PgTextColumnType("citext"))

fun Table.inet(name: String): Column<String> = registerColumn(name, PgTextColumnType("inet"))
