module.exports = async (req, res) => {
  if (!process.env.JWT_SECRET || !process.env.MONGODB_URI) {
    return res.status(503).json({ error: 'Server configuration missing' })
  }
  const { default: app } = await import('../server/index-mongodb.js')
  return app(req, res)
}
