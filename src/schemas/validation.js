const Joi = require('joi');

const schemas = {
  generateQris: Joi.object({
    nominal: Joi.number().integer().min(1).required().messages({
      'number.base': 'Nominal harus berupa angka',
      'number.integer': 'Nominal harus berupa bilangan bulat',
      'number.min': 'Nominal harus lebih besar dari 0',
      'any.required': 'Nominal harus diisi'
    }),
    generateImage: Joi.boolean().optional().default(true).messages({
      'boolean.base': 'generateImage harus berupa boolean'
    }),
    imageWidth: Joi.number().integer().min(100).max(1000).optional().default(300).messages({
      'number.base': 'imageWidth harus berupa angka',
      'number.integer': 'imageWidth harus berupa bilangan bulat',
      'number.min': 'imageWidth minimal 100 pixel',
      'number.max': 'imageWidth maksimal 1000 pixel'
    }),
    expiryMinutes: Joi.number().integer().min(1).max(1440).optional().messages({
      'number.base': 'expiryMinutes harus berupa angka',
      'number.integer': 'expiryMinutes harus berupa bilangan bulat',
      'number.min': 'expiryMinutes minimal 1 menit',
      'number.max': 'expiryMinutes maksimal 1440 menit (24 jam)'
    })
  }),
  
  createTransaction: Joi.object({
    transactionId: Joi.string().trim().required().messages({
      'string.base': 'TransactionId harus berupa string',
      'any.required': 'TransactionId harus diisi'
    }),
    amount: Joi.number().integer().min(1).required().messages({
      'number.base': 'Amount harus berupa angka',
      'number.integer': 'Amount harus berupa bilangan bulat',
      'number.min': 'Amount harus lebih besar dari 0',
      'any.required': 'Amount harus diisi'
    })
  })
};

// Validation helper function
function validateInput(schema, data) {
  const { error, value } = schema.validate(data, { abortEarly: false, stripUnknown: true });
  if (error) {
    throw new Error(error.details.map(d => d.message).join('; '));
  }
  return value;
}

module.exports = {
  schemas,
  validateInput
};