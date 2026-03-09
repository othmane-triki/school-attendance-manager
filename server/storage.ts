import { db } from "./db";
import { 
  classes, students, classTeachers, attendance, userRoles, users,
  type Class, type Student, type ClassTeacher, type Attendance, type UserRole, type User,
  type CreateClassRequest, type CreateStudentRequest, type CreateClassTeacherRequest, type CreateUserRoleRequest
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Roles
  getUserRole(userId: string): Promise<UserRole | undefined>;
  setUserRole(userId: string, request: CreateUserRoleRequest): Promise<UserRole>;
  
  // Users (Teachers)
  getTeachers(): Promise<User[]>;

  // Classes
  getClasses(): Promise<Class[]>;
  createClass(request: CreateClassRequest): Promise<Class>;
  getTeacherClasses(teacherId: string): Promise<Class[]>;

  // Students
  getStudentsByClass(classId: number): Promise<Student[]>;
  createStudent(request: CreateStudentRequest): Promise<Student>;

  // Class Teachers
  assignTeacherToClass(request: CreateClassTeacherRequest): Promise<ClassTeacher>;

  // Attendance
  getAttendance(classId: number, date: string): Promise<Attendance[]>;
  markBulkAttendance(teacherId: string, request: any): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUserRole(userId: string): Promise<UserRole | undefined> {
    const [role] = await db.select().from(userRoles).where(eq(userRoles.userId, userId));
    return role;
  }

  async setUserRole(userId: string, request: CreateUserRoleRequest): Promise<UserRole> {
    const [role] = await db
      .insert(userRoles)
      .values({ userId, role: request.role })
      .onConflictDoUpdate({
        target: userRoles.userId,
        set: { role: request.role }
      })
      .returning();
    return role;
  }

  async getTeachers(): Promise<User[]> {
    return await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt
      })
      .from(users)
      .innerJoin(userRoles, eq(users.id, userRoles.userId))
      .where(eq(userRoles.role, 'teacher'));
  }

  async getClasses(): Promise<Class[]> {
    return await db.select().from(classes);
  }

  async createClass(request: CreateClassRequest): Promise<Class> {
    const [newClass] = await db.insert(classes).values(request).returning();
    return newClass;
  }

  async getTeacherClasses(teacherId: string): Promise<Class[]> {
    const records = await db
      .select({ class: classes })
      .from(classTeachers)
      .innerJoin(classes, eq(classTeachers.classId, classes.id))
      .where(eq(classTeachers.teacherId, teacherId));
    
    return records.map(r => r.class);
  }

  async getStudentsByClass(classId: number): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.classId, classId));
  }

  async createStudent(request: CreateStudentRequest): Promise<Student> {
    const [student] = await db.insert(students).values(request).returning();
    return student;
  }

  async assignTeacherToClass(request: CreateClassTeacherRequest): Promise<ClassTeacher> {
    const [assignment] = await db.insert(classTeachers).values(request).returning();
    return assignment;
  }

  async getAttendance(classId: number, dateStr: string): Promise<Attendance[]> {
    // Assuming dateStr is 'YYYY-MM-DD'
    return await db
      .select()
      .from(attendance)
      .where(
        and(
          eq(attendance.classId, classId),
          // We map string to Date implicitly in node-postgres, or compare string to date
          eq(sql`date::text`, dateStr)
        )
      );
  }

  async markBulkAttendance(teacherId: string, request: any): Promise<boolean> {
    const { classId, date, records } = request;
    
    // Convert to attendance records
    const attendanceRecords = records.map((r: any) => ({
      studentId: r.studentId,
      classId,
      teacherId,
      date,
      status: r.status
    }));

    // For simplicity, we just delete existing attendance for this class and date, then insert
    await db.delete(attendance).where(
      and(
        eq(attendance.classId, classId),
        eq(sql`date::text`, date)
      )
    );

    if (attendanceRecords.length > 0) {
      await db.insert(attendance).values(attendanceRecords);
    }
    
    return true;
  }
}

import { sql } from "drizzle-orm";
export const storage = new DatabaseStorage();
