const express = require('express');
const Joi = require('joi');
const { getDatabase } = require('../database/init');
const router = express.Router();

// Validation schema
const addressSchema = Joi.object({
  customer_id: Joi.number().integer().positive().required(),
  address_line1: Joi.string().trim().min(5).max(255).required(),
  address_line2: Joi.string().trim().max(255).optional().allow(''),
  city: Joi.string().trim().min(2).max(100).required(),
  state: Joi.string().trim().min(2).max(100).required(),
  pin_code: Joi.string().pattern(/^[0-9]{6}$/).required().messages({
    'string.pattern.base': 'PIN code must be 6 digits'
  }),
  country: Joi.string().trim().min(2).max(100).default('India'),
  is_primary: Joi.boolean().default(false)
});

// GET /api/addresses - Get all addresses
router.get('/', (req, res) => {
  const db = getDatabase();

  const query = `
    SELECT a.*, c.first_name, c.last_name, c.email, c.phone
    FROM addresses a
    LEFT JOIN customers c ON a.customer_id = c.id
    ORDER BY a.created_at DESC
  `;

  db.all(query, [], (err, addresses) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        success: false,
        message: 'Database error occurred'
      });
    }

    res.json({
      success: true,
      data: addresses
    });

    db.close();
  });
});

// GET /api/addresses/:id - Get single address
router.get('/:id', (req, res) => {
  const addressId = parseInt(req.params.id);

  if (!addressId || addressId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid address ID'
    });
  }

  const db = getDatabase();

  const query = `
    SELECT a.*, c.first_name, c.last_name, c.email, c.phone
    FROM addresses a
    LEFT JOIN customers c ON a.customer_id = c.id
    WHERE a.id = ?
  `;

  db.get(query, [addressId], (err, address) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        success: false,
        message: 'Database error occurred'
      });
    }

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    res.json({
      success: true,
      data: address
    });

    db.close();
  });
});

// GET /api/addresses/customer/:customerId - Get addresses for a customer
router.get('/customer/:customerId', (req, res) => {
  const customerId = parseInt(req.params.customerId);

  if (!customerId || customerId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid customer ID'
    });
  }

  const db = getDatabase();

  const query = 'SELECT * FROM addresses WHERE customer_id = ? ORDER BY is_primary DESC, created_at ASC';

  db.all(query, [customerId], (err, addresses) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        success: false,
        message: 'Database error occurred'
      });
    }

    res.json({
      success: true,
      data: addresses
    });

    db.close();
  });
});

// POST /api/addresses - Create new address
router.post('/', (req, res) => {
  const { error, value } = addressSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: error.details.map(detail => detail.message)
    });
  }

  const { customer_id, address_line1, address_line2, city, state, pin_code, country, is_primary } = value;
  const db = getDatabase();

  // Check if customer exists
  const checkCustomerQuery = 'SELECT id FROM customers WHERE id = ?';
  
  db.get(checkCustomerQuery, [customer_id], (err, customer) => {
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

    db.serialize(() => {
      // If this is primary, make all other addresses non-primary
      if (is_primary) {
        db.run('UPDATE addresses SET is_primary = 0 WHERE customer_id = ?', [customer_id]);
      }

      const insertQuery = `
        INSERT INTO addresses (customer_id, address_line1, address_line2, city, state, pin_code, country, is_primary)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      db.run(insertQuery, [customer_id, address_line1, address_line2 || null, city, state, pin_code, country, is_primary], function(err) {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({
            success: false,
            message: 'Database error occurred'
          });
        }

        res.status(201).json({
          success: true,
          message: 'Address created successfully',
          data: { id: this.lastID }
        });

        db.close();
      });
    });
  });
});

// PUT /api/addresses/:id - Update address
router.put('/:id', (req, res) => {
  const addressId = parseInt(req.params.id);

  if (!addressId || addressId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid address ID'
    });
  }

  const { error, value } = addressSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: error.details.map(detail => detail.message)
    });
  }

  const { customer_id, address_line1, address_line2, city, state, pin_code, country, is_primary } = value;
  const db = getDatabase();

  db.serialize(() => {
    // If this is being set as primary, make all other addresses non-primary
    if (is_primary) {
      db.run('UPDATE addresses SET is_primary = 0 WHERE customer_id = ? AND id != ?', [customer_id, addressId]);
    }

    const updateQuery = `
      UPDATE addresses 
      SET customer_id = ?, address_line1 = ?, address_line2 = ?, city = ?, 
          state = ?, pin_code = ?, country = ?, is_primary = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    db.run(updateQuery, [customer_id, address_line1, address_line2 || null, city, state, pin_code, country, is_primary, addressId], function(err) {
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
          message: 'Address not found'
        });
      }

      res.json({
        success: true,
        message: 'Address updated successfully'
      });

      db.close();
    });
  });
});

// DELETE /api/addresses/:id - Delete address
router.delete('/:id', (req, res) => {
  const addressId = parseInt(req.params.id);

  if (!addressId || addressId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid address ID'
    });
  }

  const db = getDatabase();

  const query = 'DELETE FROM addresses WHERE id = ?';

  db.run(query, [addressId], function(err) {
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
        message: 'Address not found'
      });
    }

    res.json({
      success: true,
      message: 'Address deleted successfully'
    });

    db.close();
  });
});

module.exports = router;