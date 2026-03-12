/**
 * @swagger
 * components:
 *   schemas:
 *     Contact:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         userId:
 *           type: integer
 *           nullable: true
 *           example: 5
 *         name:
 *           type: string
 *           example: "John Doe"
 *         email:
 *           type: string
 *           format: email
 *           example: "john.doe@example.com"
 *         subject:
 *           type: string
 *           example: "Question about yacht rental"
 *         message:
 *           type: string
 *           example: "I would like to know more about the available yachts for next month."
 *         status:
 *           type: string
 *           enum: [PENDING, IN_PROGRESS, RESOLVED, CLOSED]
 *           example: PENDING
 *         response:
 *           type: string
 *           nullable: true
 *           example: "Thank you for your inquiry. We will get back to you soon."
 *         respondedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         respondedBy:
 *           type: integer
 *           nullable: true
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateContactRequest:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - subject
 *         - message
 *       properties:
 *         userId:
 *           type: integer
 *           nullable: true
 *           example: 5
 *         name:
 *           type: string
 *           example: "John Doe"
 *         email:
 *           type: string
 *           format: email
 *           example: "john.doe@example.com"
 *         subject:
 *           type: string
 *           example: "Question about yacht rental"
 *         message:
 *           type: string
 *           example: "I would like to know more about the available yachts for next month."
 *
 *     UpdateContactStatusRequest:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           type: string
 *           enum: [PENDING, IN_PROGRESS, RESOLVED, CLOSED]
 *         response:
 *           type: string
 *           nullable: true
 *         respondedBy:
 *           type: integer
 *           nullable: true
 *
 *     RespondToContactRequest:
 *       type: object
 *       required:
 *         - response
 *       properties:
 *         response:
 *           type: string
 *           example: "Thank you for your inquiry. We will get back to you soon."
 *         respondedBy:
 *           type: integer
 *           example: 1
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: Contact not found
 */

/**
 * @swagger
 * /api/v1/contacts:
 *   post:
 *     summary: Create a new contact inquiry
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateContactRequest'
 *     responses:
 *       201:
 *         description: Contact inquiry created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 contact:
 *                   $ref: '#/components/schemas/Contact'
 *       400:
 *         description: Invalid input
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/v1/contacts:
 *   get:
 *     summary: Get all contact inquiries (admin)
 *     tags: [Contact]
 *     responses:
 *       200:
 *         description: List of contact inquiries
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Contact'
 */

/**
 * @swagger
 * /api/v1/contacts/{id}:
 *   get:
 *     summary: Get contact inquiry by ID
 *     tags: [Contact]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Contact inquiry found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contact'
 *       404:
 *         description: Contact not found
 */

/**
 * @swagger
 * /api/v1/contacts/user/{userId}:
 *   get:
 *     summary: Get contact inquiries by user ID
 *     tags: [Contact]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User contact inquiries
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Contact'
 */

/**
 * @swagger
 * /api/v1/contacts/{id}/status:
 *   patch:
 *     summary: Update contact inquiry status
 *     tags: [Contact]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateContactStatusRequest'
 *     responses:
 *       200:
 *         description: Contact status updated
 *       400:
 *         description: Invalid status
 *       404:
 *         description: Contact not found
 */

/**
 * @swagger
 * /api/v1/contacts/{id}/respond:
 *   post:
 *     summary: Respond to a contact inquiry
 *     tags: [Contact]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RespondToContactRequest'
 *     responses:
 *       200:
 *         description: Response sent successfully
 *       404:
 *         description: Contact not found
 */

/**
 * @swagger
 * /api/v1/contacts/{id}:
 *   delete:
 *     summary: Delete a contact inquiry
 *     tags: [Contact]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Contact inquiry deleted successfully
 *       404:
 *         description: Contact not found
 */
