const jwt = require('jsonwebtoken');

exports.authorization = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization || '';
        const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
        const token = (req.cookies && req.cookies.access_token) || bearerToken;

        if (!token) {
            return res.status(401).json({ error: 'Authentication required. Please login first.' });
        }

        const data = jwt.verify(token, process.env.JWT_SECRET);
        req.user = data;
        return next();
    } catch (error) {
        console.error('Auth error:', error);
        res.status(401).json({ error: 'Invalid or expired token. Please login again.' });
    }
};