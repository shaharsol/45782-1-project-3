import { ErrorRequestHandler } from "express";

const responder: ErrorRequestHandler = (err, req, res, next) => {
    res.status(err.status || 500).send(err.message || 'internal server error...')
}

export default responder