/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Payment operations
 */

/**
 * @swagger
 * /api/v1/payments/pay:
 *   post:
 *     summary: Create payment for a booking
 *     description: >
 *       Creates a new payment for the authenticated user.
 *       User ID is derived from the JWT and MUST NOT be sent in the request body.
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - bookingId
 *               - amount
 *               - paymentMethod
 *             properties:
 *               bookingId:
 *                 type: string
 *                 format: uuid
 *                 example: "8e09a9e8-1ac1-4642-94dc-047845519bfd"
 *               amount:
 *                 type: number
 *                 example: 3000
 *               paymentMethod:
 *                 type: string
 *                 enum: [CARD, PAYPAL, BANK_TRANSFER]
 *     responses:
 *       201:
 *         description: Payment created successfully
 *       409:
 *         description: Payment already exists
 */

/**
 * @swagger
 * /api/v1/payments/me:
 *   get:
 *     summary: Get my payments
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user payments
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/v1/payments/booking/{bookingId}:
 *   get:
 *     summary: Get payment by booking ID
 *     description: >
 *       Check if a payment exists for a specific booking.
 *       Returns the payment details if found, or 404 if no payment exists for this booking.
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The UUID of the booking
 *         example: "8e09a9e8-1ac1-4642-94dc-047845519bfd"
 *     responses:
 *       200:
 *         description: Payment found for the booking
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 bookingId:
 *                   type: string
 *                   format: uuid
 *                 userId:
 *                   type: integer
 *                 amount:
 *                   type: number
 *                 currency:
 *                   type: string
 *                 paymentMethod:
 *                   type: string
 *                   enum: [CARD, PAYPAL, BANK_TRANSFER]
 *                 status:
 *                   type: string
 *                   enum: [PENDING, COMPLETED, FAILED, REFUNDED]
 *       404:
 *         description: No payment found for this booking
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "No payment found for this booking"
 *                 bookingId:
 *                   type: string
 *                   format: uuid
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Missing required permission
 */

/**
 * @swagger
 * /api/v1/payments:
 *   get:
 *     summary: Get all payments (admin)
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all payments
 *       403:
 *         description: Forbidden
 */

/**
 * @swagger
 * /api/v1/payments/{id}/confirm:
 *   patch:
 *     summary: Confirm a payment (system)
 *     description: >
 *       Confirms a pending payment and automatically confirms the related booking.
 *       This endpoint is intended for internal/system use (e.g. payment provider callback).
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Payment ID
 *     responses:
 *       200:
 *         description: Payment confirmed and booking activated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Payment confirmed and booking activated
 *                 payment:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     bookingId:
 *                       type: string
 *                       format: uuid
 *                     status:
 *                       type: string
 *                       enum: [COMPLETED]
 *       400:
 *         description: Invalid payment state
 *       404:
 *         description: Payment not found
 *       403:
 *         description: Forbidden
 */

/**
 * @swagger
 * /api/v1/payments/{id}/refund:
 *   post:
 *     summary: Refund a payment (admin)
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Payment refunded and booking cancelled
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Payment not found
 */
