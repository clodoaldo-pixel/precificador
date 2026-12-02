const initSqlJs = require('sql.js')
const path = require('path')
const fs = require('fs')
const { app } = require('electron')

let db

async function initDB() {
  const SQL = await initSqlJs()
  const dbPath = path.join(app.getPath('userData'), 'precificador.db')

  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS dados (
      modulo TEXT NOT NULL,
      chave TEXT NOT NULL,
      valor TEXT,
      atualizado_em INTEGER DEFAULT (strftime('%s','now')),
      PRIMARY KEY (modulo, chave)
    )
  `)

  saveDB()
}

function saveDB() {
  const dbPath = path.join(app.getPath('userData'), 'precificador.db')
  const data = db.export()
  fs.writeFileSync(dbPath, Buffer.from(data))
}

function getDados(modulo, chave) {
  const stmt = db.prepare('SELECT valor FROM dados WHERE modulo = ? AND chave = ?')
  stmt.bind([modulo, chave])
  if (stmt.step()) {
    const row = stmt.getAsObject()
    stmt.free()
    try { return JSON.parse(row.valor) } catch { return null }
  }
  stmt.free()
  return null
}

function setDados(modulo, chave, valor) {
  db.run(`
    INSERT INTO dados (modulo, chave, valor, atualizado_em)
    VALUES (?, ?, ?, strftime('%s','now'))
    ON CONFLICT (modulo, chave)
    DO UPDATE SET valor = excluded.valor, atualizado_em = excluded.atualizado_em
  `, [modulo, chave, JSON.stringify(valor)])
  saveDB()
}

module.exports = { initDB, getDados, setDados }
