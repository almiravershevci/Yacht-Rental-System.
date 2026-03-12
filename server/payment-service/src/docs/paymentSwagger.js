/**
 * @swagger
 * components:
 *   schemas:
 *     Payment:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         bookingId:
 *           type: integer
 *           example: 101
 *         userId:
 *           type: integer
 *           example: 5
 *         amount:
 *           type: number
 *           example: 2500
 *         currency:
 *           type: string
 *           example: EUR
 *         paymentMethod:
 *           type: string
 *           enum: [CARD, PAYPAL, BANK_TRANSFER]
 *         status:
 *           type: string
 *           enum: [PENDING, COMPLETED, FAILED, REFUNDED]
 *         transactionRef:
 *           type: string
 *           example: TX-1700000000000
 *         failureReason:
 *           type: string
 *           example: Insufficient funds
 *         refundedAt:
 *           type: string
 *           format: date-time
 *           example: 2026-01-02T20:00:00Z
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreatePaymentRequest:
 *       type: object
 *       required:
 *         - bookingId
 *         - userId
 *         - amount
 *         - paymentMethod
 *       properties:
 *         bookingId:
 *           type: integer
 *           example: 101
 *         userId:
 *           type: integer
 *           example: 5
 *         amount:
 *           type: number
 *           example: 2500
 *         paymentMethod:
 *           type: string
 *           enum: [CARD, PAYPAL, BANK_TRANSFER]
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: Payment not found
 */

/**
 * @swagger
 * /api/v1/payments/pay:
 *   post:
 *     summary: Create a new payment for a booking
 *     tags: [Payment]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePaymentRequest'
 *     responses:
 *       201:
 *         description: Payment created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       409:
 *         description: Payment already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/v1/payments:
 *   get:
 *     summary: Get all payments (admin)
 *     tags: [Payment]
 *     responses:
 *       200:
 *         description: List of payments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Payment'
 */

/**
 * @swagger
 * /api/v1/payments/{id}:
 *   get:
 *     summary: Get payment by ID
 *     tags: [Payment]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Payment found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Payment'
 *       404:
 *         description: Payment not found
 */

/**
 * @swagger
 * /api/v1/payments/booking/{bookingId}:
 *   get:
 *     summary: Get payment by booking ID
 *     tags: [Payment]
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Payment found
 *       404:
 *         description: Payment not found
 */

/**
 * @swagger
 * /api/v1/payments/user/{userId}:
 *   get:
 *     summary: Get payments by user
 *     tags: [Payment]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User payment history
 */

/**
 * @swagger
 * /api/v1/payments/{id}/confirm:
 *   patch:
 *     summary: Confirm a payment (system)
 *     tags: [Payment]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Payment confirmed
 *       400:
 *         description: Invalid payment state
 */

/**
 * @swagger
 * /api/v1/payments/{id}/fail:
 *   patch:
 *     summary: Mark payment as failed
 *     tags: [Payment]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 example: Card declined
 *     responses:
 *       200:
 *         description: Payment failed
 */

/**
 * @swagger
 * /api/v1/payments/{id}/refund:
 *   post:
 *     summary: Refund a completed payment
 *     tags: [Payment]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Payment refunded
 *       400:
 *         description: Only completed payments can be refunded
 */
