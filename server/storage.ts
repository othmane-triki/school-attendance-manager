import { db } from "./db";
import { 
  classes, students, classTeachers, attendance, userRoles, users,
  type Class, type Student, type ClassTeacher, type Attendance, type UserRole, type User,
  type CreateClassRequest, type CreateStudentRequest, type CreateClassTeacherRequest, type CreateUserRoleRequest
} from "@shared/schema";
import { eq, and, sql, desc, not, isNull } from "drizzle-orm";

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
  getStudent(id: number): Promise<Student | undefined>;
  updateStudent(id: number, name: string): Promise<Student>;
  deleteStudent(id: number): Promise<boolean>;
  getStudentsWithMissedCount(classId: number): Promise<any[]>;

  // Class Teachers
  assignTeacherToClass(request: CreateClassTeacherRequest): Promise<ClassTeacher>;
  removeTeacherAssignment(id: number): Promise<boolean>;

  // Attendance
  getAttendance(classId: number, date: string): Promise<Attendance[]>;
  getStudentAbsenceHistory(studentId: number): Promise<any[]>;
  markBulkAttendance(teacherId: string, request: any): Promise<boolean>;
  acknowledgeAbsence(id: number): Promise<Attendance>;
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

  async getStudent(id: number): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student;
  }

  async updateStudent(id: number, name: string): Promise<Student> {
    const [updated] = await db.update(students).set({ name }).where(eq(students.id, id)).returning();
    return updated;
  }

  async deleteStudent(id: number): Promise<boolean> {
    await db.delete(students).where(eq(students.id, id));
    return true;
  }

  async getStudentsWithMissedCount(classId: number): Promise<any[]> {
    const studentsList = await db
      .select({
        id: students.id,
        name: students.name,
        classId: students.classId
      })
      .from(students)
      .where(eq(students.classId, classId));

    const result = await Promise.all(
      studentsList.map(async (student) => {
        const missedRecords = await db
          .select()
          .from(attendance)
          .where(
            and(
              eq(attendance.studentId, student.id),
              eq(attendance.status, 'absent')
            )
          );
        return {
          ...student,
          missedCount: missedRecords.length,
          unacknowledgedAbsences: missedRecords.filter(a => !a.acknowledgedAt).length
        };
      })
    );
    return result;
  }

  async assignTeacherToClass(request: CreateClassTeacherRequest): Promise<ClassTeacher> {
    const [assignment] = await db.insert(classTeachers).values(request).returning();
    return assignment;
  }

  async removeTeacherAssignment(id: number): Promise<boolean> {
    await db.delete(classTeachers).where(eq(classTeachers.id, id));
    return true;
  }

  async getAttendance(classId: number, dateStr: string): Promise<Attendance[]> {
    return await db
      .select()
      .from(attendance)
      .where(
        and(
          eq(attendance.classId, classId),
          eq(sql`date::text`, dateStr)
        )
      );
  }

  async getStudentAbsenceHistory(studentId: number): Promise<any[]> {
    return await db
      .select({
        id: attendance.id,
        date: attendance.date,
        status: attendance.status,
        acknowledgedAt: attendance.acknowledgedAt,
        className: classes.name,
        teacherName: sql`COALESCE(${users.firstName}, '') || ' ' || COALESCE(${users.lastName}, '')`
      })
      .from(attendance)
      .innerJoin(classes, eq(attendance.classId, classes.id))
      .innerJoin(users, eq(attendance.teacherId, users.id))
      .where(eq(attendance.studentId, studentId))
      .orderBy(desc(attendance.date));
  }

  async markBulkAttendance(teacherId: string, request: any): Promise<boolean> {
    const { classId, date, records } = request;
    
    const attendanceRecords = records.map((r: any) => ({
      studentId: r.studentId,
      classId,
      teacherId,
      date,
      status: r.status
    }));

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

  async acknowledgeAbsence(id: number): Promise<Attendance> {
    const [updated] = await db
      .update(attendance)
      .set({ acknowledgedAt: new Date() })
      .where(eq(attendance.id, id))
      .returning();
    return updated;
  }
}

import { sql } from "drizzle-orm";
export const storage = new DatabaseStorage();
