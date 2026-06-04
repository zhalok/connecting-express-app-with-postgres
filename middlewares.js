const morgan = require("morgan")


const loggerMiddleware = () => {
    morgan.token("body", (req) => {
      return Object.keys(req.body).length ? JSON.stringify(req.body) : ""
    })
    
    // 2. Define a custom token for the current date/time
    morgan.token("date", () => {
      return new Date().toISOString()
    })
    
    // 3. Combine tokens into a clean, readable standard format string
    // Format: [TIMESTAMP] METHOD URL STATUS RESPONSE_TIMEms - REQ_BODY
    const logFormat = "[:date] :method :url :status :response-time[3]ms"
    
    return morgan(logFormat)
}

module.exports = {
    loggerMiddleware
}