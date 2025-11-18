import Joi from "joi";

export const vacationIdParamValidator = Joi.object({
    vacationId: Joi.number().integer().min(1).required()
});

