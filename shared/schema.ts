import { pgTable, text, serial, integer, date, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import { users } from "./models/auth";

export * from "./models/auth";

export const userRoles = pgTable("user_roles", {
  userId: varchar("user_id").primaryKey().references(() => users.id),
  role: text("role").notNull(), // 'admin', 'teacher'
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  classId: integer("class_id").notNull().references(() => classes.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const classTeachers = pgTable("class_teachers", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").notNull().references(() => classes.id),
  teacherId: varchar("teacher_id").notNull().references(() => users.id),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => students.id),
  classId: integer("class_id").notNull().references(() => classes.id),
  teacherId: varchar("teacher_id").notNull().references(() => users.id),
  date: date("date").notNull(), // YYYY-MM-DD
  status: text("status").notNull(), // 'present', 'absent', 'late'
  acknowledgedAt: timestamp("acknowledged_at"), // When admin acknowledged the absence
});

export const classesRelations = relations(classes, ({ many }) => ({
  students: many(students),
  teachers: many(classTeachers),
  attendance: many(attendance),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  class: one(classes, {
    fields: [students.classId],
    references: [classes.id],
  }),
  attendance: many(attendance),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  role: one(userRoles, {
    fields: [users.id],
    references: [userRoles.userId],
  }),
  classes: many(classTeachers),
  attendance: many(attendance),
}));

export const classTeachersRelations = relations(classTeachers, ({ one }) => ({
  class: one(classes, {
    fields: [classTeachers.classId],
    references: [classes.id],
  }),
  teacher: one(users, {
    fields: [classTeachers.teacherId],
    references: [users.id],
  }),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  student: one(students, {
    fields: [attendance.studentId],
    references: [students.id],
  }),
  class: one(classes, {
    fields: [attendance.classId],
    references: [classes.id],
  }),
  teacher: one(users, {
    fields: [attendance.teacherId],
    references: [users.id],
  }),
}));

// Schemas
export const insertClassSchema = createInsertSchema(classes).omit({ id: true, createdAt: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true, createdAt: true });
export const insertClassTeacherSchema = createInsertSchema(classTeachers).omit({ id: true });
export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true });
export const insertUserRoleSchema = createInsertSchema(userRoles);

// Types
export type Class = typeof classes.$inferSelect;
export type Student = typeof students.$inferSelect;
export type ClassTeacher = typeof classTeachers.$inferSelect;
export type Attendance = typeof attendance.$inferSelect;
export type UserRole = typeof userRoles.$inferSelect;

export type CreateClassRequest = z.infer<typeof insertClassSchema>;
export type CreateStudentRequest = z.infer<typeof insertStudentSchema>;
export type CreateClassTeacherRequest = z.infer<typeof insertClassTeacherSchema>;
export type CreateAttendanceRequest = z.infer<typeof insertAttendanceSchema>;
export type CreateUserRoleRequest = z.infer<typeof insertUserRoleSchema>;
