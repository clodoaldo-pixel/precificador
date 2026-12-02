import { Hono } from 'hono'
import { handle } from 'hono/cloudflare-pages'
import { cors } from 'hono/cors'

const app = new Hono().basePath('/api')

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

app.onError((err, c) => {
  console.error('API Error:', err.message, err.stack)
  return c.json({ error: err.message }, 500)
})

async function hashPwd(password, salt) {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' },
    keyMaterial, 256
  )
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
}

async function getSession(c) {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  if (!token) return null
  return c.env.DB.prepare(
    'SELECT usuario_id FROM sessoes WHERE token = ? AND expira_em > unixepoch()'
  ).bind(token).first()
}

async function requireAuth(c, next) {
  const session = await getSession(c)
  if (!session) return c.json({ error: 'Não autenticado' }, 401)
  c.set('userId', session.usuario_id)
  await next()
}

// POST /api/auth/register
app.post('/auth/register', async (c) => {
  const { email, senha } = await c.req.json()
  if (!email || !senha || senha.length < 6)
    return c.json({ error: 'Email e senha (mín. 6 caracteres) obrigatórios' }, 400)

  const exists = await c.env.DB.prepare(
    'SELECT id FROM usuarios WHERE email = ?'
  ).bind(email.toLowerCase()).first()
  if (exists) return c.json({ error: 'Email já cadastrado' }, 409)

  const salt = crypto.randomUUID()
  const hash = await hashPwd(senha, salt)
  const id = crypto.randomUUID()
  await c.env.DB.prepare(
    'INSERT INTO usuarios (id, email, senha_hash, salt, criado_em) VALUES (?, ?, ?, ?, unixepoch())'
  ).bind(id, email.toLowerCase(), hash, salt).run()

  const token = crypto.randomUUID()
  const expira = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30
  await c.env.DB.prepare(
    'INSERT INTO sessoes (token, usuario_id, expira_em) VALUES (?, ?, ?)'
  ).bind(token, id, expira).run()

  return c.json({ token, email: email.toLowerCase() })
})

// POST /api/auth/login
app.post('/auth/login', async (c) => {
  const { email, senha } = await c.req.json()
  const user = await c.env.DB.prepare(
    'SELECT id, senha_hash, salt FROM usuarios WHERE email = ?'
  ).bind(email.toLowerCase()).first()
  if (!user) return c.json({ error: 'Email ou senha incorretos' }, 401)

  const hash = await hashPwd(senha, user.salt)
  if (hash !== user.senha_hash) return c.json({ error: 'Email ou senha incorretos' }, 401)

  const token = crypto.randomUUID()
  const expira = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30
  await c.env.DB.prepare(
    'INSERT INTO sessoes (token, usuario_id, expira_em) VALUES (?, ?, ?)'
  ).bind(token, user.id, expira).run()

  return c.json({ token, email: email.toLowerCase() })
})

// POST /api/auth/logout
app.post('/auth/logout', requireAuth, async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  await c.env.DB.prepare('DELETE FROM sessoes WHERE token = ?').bind(token).run()
  return c.json({ ok: true })
})

// GET /api/me
app.get('/me', requireAuth, async (c) => {
  const user = await c.env.DB.prepare(
    'SELECT email FROM usuarios WHERE id = ?'
  ).bind(c.get('userId')).first()
  return c.json(user)
})

// GET /api/dados/:modulo/:chave
app.get('/dados/:modulo/:chave', requireAuth, async (c) => {
  const { modulo, chave } = c.req.param()
  const row = await c.env.DB.prepare(
    'SELECT valor FROM dados WHERE usuario_id = ? AND modulo = ? AND chave = ?'
  ).bind(c.get('userId'), modulo, chave).first()
  if (!row) return c.json(null)
  try { return c.json(JSON.parse(row.valor)) } catch { return c.json(null) }
})

// PUT /api/dados/:modulo/:chave
app.put('/dados/:modulo/:chave', requireAuth, async (c) => {
  const { modulo, chave } = c.req.param()
  const valor = await c.req.json()
  await c.env.DB.prepare(`
    INSERT INTO dados (usuario_id, modulo, chave, valor, atualizado_em)
    VALUES (?, ?, ?, ?, unixepoch())
    ON CONFLICT (usuario_id, modulo, chave)
    DO UPDATE SET valor = excluded.valor, atualizado_em = excluded.atualizado_em
  `).bind(c.get('userId'), modulo, chave, JSON.stringify(valor)).run()
  return c.json({ ok: true })
})

export const onRequest = handle(app)
