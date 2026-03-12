/**
 * @swagger
 * tags:
 *   name: Contacts
 *   description: Contact form and inquiry operations
 */

/**
 * @swagger
 * /api/v1/contacts:
 *   post:
 *     summary: Submit a contact inquiry
 *     description: >
 *       Submit a new contact inquiry. This endpoint is publicly accessible (no authentication required).
 *       If a user is authenticated, their user ID will be automatically associated with the inquiry.
 *     tags: [Contacts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - subject
 *               - message
 *             properties:
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john.doe@example.com"
 *               subject:
 *                 type: string
 *                 example: "Question about yacht rental"
 *               message:
 *                 type: string
 *                 example: "I would like to know more about the available yachts for next month."
 *     responses:
 *       201:
 *         description: Contact inquiry submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Contact inquiry submitted successfully
 *                 contact:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     subject:
 *                       type: string
 *                     message:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [PENDING, IN_PROGRESS, RESOLVED, CLOSED]
 *       400:
 *         description: Invalid input
 */

/**
 * @swagger
 * /api/v1/contacts/me:
 *   get:
 *     summary: Get my contact inquiries
 *     description: Get all contact inquiries submitted by the authenticated user
 *     tags: [Contacts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user contact inquiries
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   name:
 *                     type: string
 *                   email:
 *                     type: string
 *                   subject:
 *                     type: string
 *                   message:
 *                     type: string
 *                   status:
 *                     type: string
 *                     enum: [PENDING, IN_PROGRESS, RESOLVED, CLOSED]
 *                   response:
 *                     type: string
 *                     nullable: true
 *                   respondedAt:
 *                     type: string
 *                     format: date-time
 *                     nullable: true
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/v1/contacts/{id}:
 *   get:
 *     summary: Get contact inquiry by ID
 *     description: Get details of a specific contact inquiry
 *     tags: [Contacts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Contact inquiry ID
 *     responses:
 *       200:
 *         description: Contact inquiry found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 userId:
 *                   type: integer
 *                   nullable: true
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 subject:
 *                   type: string
 *                 message:
 *                   type: string
 *                 status:
 *                   type: string
 *                   enum: [PENDING, IN_PROGRESS, RESOLVED, CLOSED]
 *                 response:
 *                   type: string
 *                   nullable: true
 *                 respondedAt:
 *                   type: string
 *                   format: date-time
 *                   nullable: true
 *                 respondedBy:
 *                   type: integer
 *                   nullable: true
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Contact inquiry not found
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/v1/contacts:
 *   get:
 *     summary: Get all contact inquiries (admin)
 *     description: Get all contact inquiries. Requires admin permissions.
 *     tags: [Contacts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all contact inquiries
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   userId:
 *                     type: integer
 *                     nullable: true
 *                   name:
 *                     type: string
 *                   email:
 *                     type: string
 *                   subject:
 *                     type: string
 *                   message:
 *                     type: string
 *                   status:
 *                     type: string
 *                     enum: [PENDING, IN_PROGRESS, RESOLVED, CLOSED]
 *                   response:
 *                     type: string
 *                     nullable: true
 *                   respondedAt:
 *                     type: string
 *                     format: date-time
 *                     nullable: true
 *                   respondedBy:
 *                     type: integer
 *                     nullable: true
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       403:
 *         description: Forbidden - Missing required permission
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/v1/contacts/{id}/status:
 *   patch:
 *     summary: Update contact inquiry status (admin)
 *     description: Update the status of a contact inquiry. Requires admin permissions.
 *     tags: [Contacts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Contact inquiry ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, IN_PROGRESS, RESOLVED, CLOSED]
 *                 example: IN_PROGRESS
 *               response:
 *                 type: string
 *                 nullable: true
 *                 example: "We are looking into your inquiry."
 *     responses:
 *       200:
 *         description: Contact status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Contact status updated successfully
 *                 contact:
 *                   type: object
 *       400:
 *         description: Invalid status
 *       404:
 *         description: Contact inquiry not found
 *       403:
 *         description: Forbidden - Missing required permission
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/v1/contacts/{id}/respond:
 *   post:
 *     summary: Respond to a contact inquiry (admin)
 *     description: Send a response to a contact inquiry. This automatically sets the status to RESOLVED. Requires admin permissions.
 *     tags: [Contacts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Contact inquiry ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - response
 *             properties:
 *               response:
 *                 type: string
 *                 example: "Thank you for your inquiry. We will get back to you soon."
 *     responses:
 *       200:
 *         description: Response sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Response sent successfully
 *                 contact:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     status:
 *                       type: string
 *                       enum: [RESOLVED]
 *                     response:
 *                       type: string
 *                     respondedAt:
 *                       type: string
 *                       format: date-time
 *                     respondedBy:
 *                       type: integer
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Contact inquiry not found
 *       403:
 *         description: Forbidden - Missing required permission
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/v1/contacts/{id}:
 *   delete:
 *     summary: Delete a contact inquiry (admin)
 *     description: Delete a contact inquiry. Requires admin permissions.
 *     tags: [Contacts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Contact inquiry ID
 *     responses:
 *       200:
 *         description: Contact inquiry deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Contact inquiry deleted successfully
 *       404:
 *         description: Contact inquiry not found
 *       403:
 *         description: Forbidden - Missing required permission
 *       401:
 *         description: Unauthorized
 */
