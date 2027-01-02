const { Op } = require('sequelize');
const { CUSTOMER_ROLES } = require('../constants/customer.constants');

const CUSTOMER_ATTRIBUTES = [
    'id',
    'firstName',
    'lastName',
    'email',
    'roleId',
    'phone',
    'isActive',
    'avatar',
    'googleId',
    'lastLoginAt',
    'createdAt',
    'updatedAt',
];

class CustomerRepository {
    constructor({ User, Role }) {
        this.User = User;
        this.Role = Role;
    }

    _roleInclude() {
        return {
            model: this.Role,
            as: 'role',
            attributes: ['id', 'name'],
            where: { name: CUSTOMER_ROLES.CUSTOMER },
            required: true, // INNER JOIN on Users.roleId -> Roles.id
        };
    }

    async findCustomers({ page, limit, search, isActive, createdFrom, createdTo }) {
        const where = {};

        if (search) {
            where[Op.or] = [
                { firstName: { [Op.iLike]: `%${search}%` } },
                { lastName: { [Op.iLike]: `%${search}%` } },
                { email: { [Op.iLike]: `%${search}%` } },
                { phone: { [Op.iLike]: `%${search}%` } },
            ];
        }

        if (typeof isActive === 'boolean') {
            where.isActive = isActive;
        }

        if (createdFrom || createdTo) {
            where.createdAt = {};
            if (createdFrom) where.createdAt[Op.gte] = new Date(createdFrom);
            if (createdTo) where.createdAt[Op.lte] = new Date(createdTo);
        }

        const offset = (page - 1) * limit;

        const { rows, count } = await this.User.findAndCountAll({
            where,
            attributes: CUSTOMER_ATTRIBUTES,
            include: [this._roleInclude()],
            order: [['createdAt', 'DESC']],
            limit,
            offset,
        });

        return {
            items: rows.map((row) => row.toJSON()),
            total: count,
            page,
            limit,
        };
    }

    async findCustomerById(id) {
        const user = await this.User.findOne({
            where: { id },
            attributes: CUSTOMER_ATTRIBUTES,
            include: [this._roleInclude()],
        });

        return user ? user.toJSON() : null;
    }

    async updateCustomerActiveStatus(id, isActive) {
        const existing = await this.findCustomerById(id);
        if (!existing) return null;

        await this.User.update({ isActive }, { where: { id } });
        return this.findCustomerById(id);
    }
}

module.exports = CustomerRepository;