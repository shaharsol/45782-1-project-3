import express, { json, Request, Response, NextFunction } from 'express'
import { createServer } from 'http'
import logger from './middlewares/error/logger';
import responder from './middlewares/error/responder';
import notFound from './middlewares/not-found';
import config from 'config'
import sequelize from './db/sequelize';
import cors from 'cors'
import fileUpload from 'express-fileupload';
import authRouter from './routers/auth'
import vacationsRouter from './routers/vacations'
import followersRouter from './routers/followers'
import reportsRouter from './routers/reports'
import { initSocketServer } from './socket/socketServer'
import { createAppBucketIfNotExists } from './services/s3'

const app = express()
const httpServer = createServer(app)

const port = config.get<number>('app.port')
const appName = config.get<string>('app.name')

app.use(cors())
app.use(json())
app.use(fileUpload())

app.use('/auth', authRouter)
app.use('/vacations', vacationsRouter)
app.use('/followers', followersRouter)
app.use('/reports', reportsRouter)

app.use(notFound)

// Error handlers must be after all routes
// @ts-ignore - Express 5 error handler type issue
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    logger(err, req, res, next)
})

// @ts-ignore - Express 5 error handler type issue  
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    responder(err, req, res, next)
});

(async () => {
    await sequelize.sync({ force: process.argv[2] === 'sync' } as any)
    await createAppBucketIfNotExists()
    
    initSocketServer(httpServer)
    
    httpServer.listen(port, () => console.log(`${appName} started on port ${port}`))
})()