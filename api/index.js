/**
 * Vercel Serverless Function Entry Point
 * 
 * This wraps the Express app for Vercel's serverless environment.
 * Ensures MongoDB is connected before handling each request.
 */

const { app, connectDB } = require('../server/server');

module.exports = async (req, res) => {
    await connectDB();
    return app(req, res);
};
