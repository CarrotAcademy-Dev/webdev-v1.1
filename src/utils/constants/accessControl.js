// Role-based access constants

export const ROLES = {
    SUPER_ADMIN: 'super_admin',
    ADMIN: 'admin',
    STAFF: 'staff'
};

export const JABATAN = {
    CSO: 'Customer Support Officer',
    ESO: 'Education Support Officer', 
    FINANCE: 'Finance Accounting',
    IT: 'IT Developer',
    MARCOM: 'Marketing Communications Specialist',
    MARCOM_ALT: 'Marketing Communications Spesialist',
    MENTOR: 'Illustration Drawing Teacher',
    MENTOR_ALT: 'Illustation Drawing Teacher',
    INTERN: 'Intern',
    OPERATION: 'Operation Director',
    EDU: 'Education Director',
    HRGA: 'HR&GA Officer',
    SMS: 'Social Media Specialist',
    OB: 'Office Boy'
    // Add more jabatan as needed
};

// Access control groups
export const ACCESS_GROUPS = {
    ADMIN_ONLY: {
        allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN]
    },
    SUPER_ADMIN_ONLY: {
        allowedRoles: [ROLES.SUPER_ADMIN]
    },
    CSO_ONLY: {
        allowedJabatan: [JABATAN.CSO]
    },
    ESO_ONLY: {
        allowedJabatan: [JABATAN.ESO]
    },
    FINANCE_ONLY: {
        allowedJabatan: [JABATAN.FINANCE]
    },
    HRGA_ONLY: {
        allowedJabatan: [JABATAN.HRGA]
    },
    // Admin can also access CSO pages
    CSO_OR_ADMIN: {
        allowedJabatan: [JABATAN.CSO],
        allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
        requireAny: true
    },
    // Admin can also access ESO pages
    ESO_OR_ADMIN: {
        allowedJabatan: [JABATAN.ESO],
        allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
        requireAny: true
    },
    // Admin can also access Finance pages
    FINANCE_OR_ADMIN: {
        allowedJabatan: [JABATAN.FINANCE],
        allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
        requireAny: true
    },
    // Admin can also access HRGA pages
    HRGA_OR_ADMIN: {
        allowedJabatan: [JABATAN.HRGA],
        allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
        requireAny: true
    },
    // Marcom access groups
    MARCOM_ONLY: {
        allowedJabatan: [
            JABATAN.MARCOM,
            JABATAN.MARCOM_ALT,
            'Marketing Communications Specialist',
            'Marketing Communications Spesialist',
            'Marcom'
        ]
    },
    MARCOM_OR_ADMIN: {
        allowedJabatan: [
            JABATAN.MARCOM,
            JABATAN.MARCOM_ALT,
            'Marketing Communications Specialist',
            'Marketing Communications Spesialist',
            'Marcom'
        ],
        allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
        requireAny: true
    },
    // Social Media Freelance access group
    SOCMED_FREELANCE_OR_ADMIN: {
        allowedUsers: ['Ayustia Putri Handayani'],
        allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
        requireAny: true
    },
    // Mentor access group
    MENTOR_OR_ADMIN: {
        allowedJabatan: [JABATAN.MENTOR, JABATAN.MENTOR_ALT, 'Mentor'],
        allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
        requireAny: true
    }
};
