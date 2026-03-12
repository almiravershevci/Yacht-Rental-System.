/**
 * @swagger
 * tags:
 *   name: Yachts
 *   description: Yacht management endpoints (API Gateway)
 */

/* ===================== PUBLIC ===================== */

/**
 * @swagger
 * /api/v1/yachts:
 *   get:
 *     summary: Get all yachts
 *     description: Public endpoint to retrieve available yachts
 *     tags: [Yachts]
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of yachts
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/v1/yachts/{id}:
 *   get:
 *     summary: Get yacht by ID
 *     description: Public endpoint to retrieve yacht details
 *     tags: [Yachts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Yacht details
 *       404:
 *         description: Yacht not found
 */

/* ===================== ADMIN ===================== */

/**
 * @swagger
 * /api/v1/yachts:
 *   post:
 *     summary: Create a new yacht
 *     description: Admin-only endpoint
 *     tags: [Yachts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - capacity
 *               - price
 *               - type
 *               - location
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ocean Dream
 *               description:
 *                 type: string
 *               capacity:
 *                 type: integer
 *                 example: 8
 *               price:
 *                 type: number
 *                 example: 1500
 *               type:
 *                 type: string
 *                 enum: [SAILING, MOTOR, LUXURY, CATAMARAN]
 *               location:
 *                 type: string
 *                 example: Monaco
 *               imageUrl:
 *                 type: string
 *                 example: https://cdn.example.com/yachts/ocean-dream.jpg
 *     responses:
 *       201:
 *         description: Yacht created successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */

/**
 * @swagger
 * /api/v1/yachts/{id}:
 *   put:
 *     summary: Update yacht
 *     description: Admin-only endpoint
 *     tags: [Yachts]
 *     security:
 *       - bearerAuth: []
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
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               capacity:
 *                 type: integer
 *               price:
 *                 type: number
 *               location:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Yacht updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */

/**
 * @swagger
 * /api/v1/yachts/{id}/status:
 *   patch:
 *     summary: Update yacht status
 *     description: Admin-only endpoint
 *     tags: [Yachts]
 *     security:
 *       - bearerAuth: []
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
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [AVAILABLE, RENTED, MAINTENANCE]
 *     responses:
 *       200:
 *         description: Yacht status updated
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */

/**
 * @swagger
 * /api/v1/yachts/{id}:
 *   delete:
 *     summary: Delete yacht
 *     description: Soft delete (admin-only)
 *     tags: [Yachts]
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
 *         description: Yacht deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
