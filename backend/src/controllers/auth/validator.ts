import Joi from "joi";

export const registerValidator = Joi.object({
    firstName: Joi.string().min(2).max(100).required(),
    lastName: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().max(255).required(),
    username: Joi.string().min(3).max(100).required(),
    password: Joi.string().min(4).max(100).required()
});

export const loginValidator = Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
});

