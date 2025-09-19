const express = require('express');
const Joi = require('joi');
const { getDatabase } = require('../database/init');
const router = express.Router();

// Validation schemas
const customerSchema = Joi.object({
  first_name: Joi.string().trim().min(2).max(100).required(),
  last_name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().optional().allow(''),
  phone: Joi.string().pattern(/^[0-9]{10}$/).required().messages({
    'string.pattern.base': 'Phone number must be 10 digits'
  })
});

const searchSchema = Joi.object({
  search: Joi.string().trim().optional().allow(''),
  city: Joi.string().trim().optional().allow(''),
  state: Joi.string().trim().optional().allow(''),
  pin_code: Joi.string().trim().optional().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort_by: Joi.string().valid('first_name', 'last_name', 'email', 'phone', 'created_at').default('created_at'),
  order: Joi.string().valid('ASC', 'DESC').default('DESC')
});

// GET /api/customers - Get all customers with search and pagination
router.get('/', async (req, res) => {
  try {
    const { error, value } = searchSchema.validate(req.query);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => detail.message)
      });
    }

    const { search, city, state, pin_code, page, limit, sort_by, order } = value;
    const offset = (page - 1) * limit;

    const db = getDatabase();

    let baseQuery = `
      FROM customers c
      LEFT JOIN addresses a ON c.id = a.customer_id
      WHERE 1=1
    `;
    
    let params = [];

    if (search) {
      baseQuery += ` AND (c.first_name LIKE ? OR c.last_name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?)`;
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam, searchParam);
    }

    if (city) {
      baseQuery += ` AND a.city LIKE ?`;
      params.push(`%${city}%`);
    }

    if (state) {
      baseQuery += ` AND a.state LIKE ?`;
      params.push(`%${state}%`);
    }

    if (pin_code) {
      baseQuery += ` AND a.pin_code LIKE ?`;
      params.push(`%${pin_code}%`);
    }

    // Get total count
    const countQuery = `SELECT COUNT(DISTINCT c.id) as total ${baseQuery}`;
    
    db.get(countQuery, params, (err, countResult) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({
          success: false,
          message: 'Database error occurred'
        });
      }

      const total = countResult.total;

      // Get customers with addresses
      const dataQuery = `
        SELECT DISTINCT 
          c.id, c.first_name, c.last_name, c.email, c.phone, c.created_at, c.updated_at,
          GROUP_CONCAT(
            json_object(
              'id', a.id,
              'address_line1', a.address_line1,
              'address_line2', a.address_line2,
              'city', a.city,
              'state', a.state,
              'pin_code', a.pin_code,
              'country', a.country,
              'is_primary', a.is_primary
            )
          ) as addresses_json
        ${baseQuery}
        GROUP BY c.id
        ORDER BY c.${sort_by} ${order}
        LIMIT ? OFFSET ?
      `;

      db.all(dataQuery, [...params, limit, offset], (err, customers) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({
            success: false,
            message: 'Database error occurred'
          });
        }

        // Parse addresses JSON
        const customersWithAddresses = customers.map(customer => ({
          ...customer,
          addresses: customer.addresses_json ? 
            JSON.parse(`[${customer.addresses_json}]`).filter(addr => addr.id) : [],
          addresses_json: undefined
        }));

        res.json({
          success: true,
          data: customersWithAddresses,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
          }
        });

        db.close();
      });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/customers/:id - Get single customer
router.get('/:id', (req, res) => {
  const customerId = parseInt(req.params.id);

  if (!customerId || customerId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid customer ID'
    });
  }

  const db = getDatabase();

  const customerQuery = 'SELECT * FROM customers WHERE id = ?';
  const addressesQuery = 'SELECT * FROM addresses WHERE customer_id = ? ORDER BY is_primary DESC, created_at ASC';

  db.get(customerQuery, [customerId], (err, customer) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        success: false,
        message: 'Database error occurred'
      });
    }

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    db.all(addressesQuery, [customerId], (err, addresses) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({
          success: false,
          message: 'Database error occurred'
        });
      }

      res.json({
        success: true,
        data: {
          ...customer,
          addresses: addresses || []
        }
      });

      db.close();
    });
  });
});

// POST /api/customers - Create new customer
router.post('/', (req, res) => {
  const { error, value } = customerSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: error.details.map(detail => detail.message)
    });
  }

  const { first_name, last_name, email, phone } = value;
  const db = getDatabase();

  const query = `
    INSERT INTO customers (first_name, last_name, email, phone)
    VALUES (?, ?, ?, ?)
  `;

  db.run(query, [first_name, last_name, email || null, phone], function(err) {
    if (err) {
      console.error('Database error:', err);
      
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(409).json({
          success: false,
          message: 'Customer with this email already exists'
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Database error occurred'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: { id: this.lastID }
    });

    db.close();
  });
});

// PUT /api/customers/:id - Update customer
router.put('/:id', (req, res) => {
  const customerId = parseInt(req.params.id);

  if (!customerId || customerId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid customer ID'
    });
  }

  const { error, value } = customerSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: error.details.map(detail => detail.message)
    });
  }

  const { first_name, last_name, email, phone } = value;
  const db = getDatabase();

  const query = `
    UPDATE customers 
    SET first_name = ?, last_name = ?, email = ?, phone = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

  db.run(query, [first_name, last_name, email || null, phone, customerId], function(err) {
    if (err) {
      console.error('Database error:', err);
      
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(409).json({
          success: false,
          message: 'Customer with this email already exists'
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Database error occurred'
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.json({
      success: true,
      message: 'Customer updated successfully'
    });

    db.close();
  });
});

// DELETE /api/customers/:id - Delete customer
router.delete('/:id', (req, res) => {
  const customerId = parseInt(req.params.id);

  if (!customerId || customerId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid customer ID'
    });
  }

  const db = getDatabase();

  // First delete all addresses, then delete customer
  db.serialize(() => {
    db.run('DELETE FROM addresses WHERE customer_id = ?', [customerId]);
    
    db.run('DELETE FROM customers WHERE id = ?', [customerId], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({
          success: false,
          message: 'Database error occurred'
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }

      res.json({
        success: true,
        message: 'Customer deleted successfully'
      });

      db.close();
    });
  });
});

module.exports = router;