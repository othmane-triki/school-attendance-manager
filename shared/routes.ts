import { z } from 'zod';
import { 
  insertClassSchema, 
  insertStudentSchema, 
  insertClassTeacherSchema,
  insertUserRoleSchema
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  classes: {
    list: {
      method: 'GET' as const,
      path: '/api/classes' as const,
      responses: {
        200: z.array(z.any()), // Array of Class
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/classes' as const,
      input: insertClassSchema,
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      }
    }
  },
  students: {
    list: {
      method: 'GET' as const,
      path: '/api/classes/:classId/students' as const,
      responses: {
        200: z.array(z.any()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/students' as const,
      input: insertStudentSchema,
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      }
    }
  },
  teachers: {
    list: {
      method: 'GET' as const,
      path: '/api/teachers' as const,
      responses: {
        200: z.array(z.any()), // Array of Users
      }
    },
    assignedClasses: {
      method: 'GET' as const,
      path: '/api/teachers/classes' as const,
      responses: {
        200: z.array(z.any()),
      }
    },
    assign: {
      method: 'POST' as const,
      path: '/api/class-teachers' as const,
      input: insertClassTeacherSchema,
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      }
    }
  },
  attendance: {
    list: {
      method: 'GET' as const,
      path: '/api/classes/:classId/attendance' as const,
      responses: {
        200: z.array(z.any()),
      }
    },
    markBulk: {
      method: 'POST' as const,
      path: '/api/attendance/bulk' as const,
      input: z.object({
        classId: z.coerce.number(),
        date: z.string(),
        records: z.array(z.object({
          studentId: z.coerce.number(),
          status: z.string() // 'present', 'absent', 'late'
        }))
      }),
      responses: {
        200: z.object({ success: z.boolean() }),
        400: errorSchemas.validation,
      }
    }
  },
  userRoles: {
    get: {
      method: 'GET' as const,
      path: '/api/user-roles/me' as const,
      responses: {
        200: z.object({ role: z.string() }),
        404: errorSchemas.notFound,
      }
    },
    set: {
      method: 'POST' as const,
      path: '/api/user-roles' as const,
      input: z.object({ role: z.string() }),
      responses: {
        201: z.any(),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
