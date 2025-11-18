import Joi from "joi";

export const vacationIdValidator = Joi.object({
    id: Joi.number().integer().min(1).required()
});

// Helper to get today's date at midnight
const getTodayMidnight = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
};

export const createVacationValidator = Joi.object({
    destination: Joi.string().min(2).max(255).required(),
    description: Joi.string().min(10).required(),
    startDate: Joi.date().iso()
        .min(getTodayMidnight())
        .required()
        .messages({
            'date.min': 'Start date cannot be in the past. Please select today or a future date.'
        }),
    endDate: Joi.date().iso()
        .min(Joi.ref('startDate'))
        .required()
        .messages({
            'date.min': 'End date must be after or equal to start date.'
        }),
    price: Joi.number().min(0).max(10000).required(),
    imageFileName: Joi.string().max(255).allow(null, '')
});

// Update validator - allows editing past vacations
export const updateVacationValidator = Joi.object({
    destination: Joi.string().min(2).max(255),
    description: Joi.string().min(10),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso().when('startDate', {
        is: Joi.exist(),
        then: Joi.date().min(Joi.ref('startDate')).messages({
            'date.min': 'End date must be after or equal to start date.'
        })
    }),
    price: Joi.number().min(0).max(10000),
    imageFileName: Joi.string().max(255).allow(null, '')
}).min(1);

