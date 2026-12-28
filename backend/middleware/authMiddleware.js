
const jwt = require('jsonwebtoken')

const protect = (req, res, next) => {
    try {
        let token

        // Get token from Authorization header
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer ')
        ) {
            token = req.headers.authorization.split(' ')[1]
        }

        if (!token) {
            return res.status(401).json({
                message: 'Not authorized. Please login.'
            })
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // Store user information in request
        req.user = decoded

        next()

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        })
    }
}

module.exports = { protect }
