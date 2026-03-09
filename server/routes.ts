import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  // User Roles
  app.get(api.userRoles.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const role = await storage.getUserRole(userId);
    if (!role) {
      return res.status(404).json({ message: "Role not found" });
    }
    res.json(role);
  });

  app.post(api.userRoles.set.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.userRoles.set.input.parse(req.body);
      const role = await storage.setUserRole(userId, { userId, role: input.role });
      res.status(201).json(role);
    } catch (error) {
      res.status(400).json({ message: "Invalid role" });
    }
  });

  // Classes
  app.get(api.classes.list.path, isAuthenticated, async (req: any, res) => {
    const classes = await storage.getClasses();
    res.json(classes);
  });

  app.post(api.classes.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.classes.create.input.parse(req.body);
      const newClass = await storage.createClass(input);
      res.status(201).json(newClass);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  // Students
  app.get(api.students.list.path, isAuthenticated, async (req: any, res) => {
    const students = await storage.getStudentsByClass(Number(req.params.classId));
    res.json(students);
  });

  app.get(api.students.get.path, isAuthenticated, async (req: any, res) => {
    const student = await storage.getStudent(Number(req.params.id));
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(student);
  });

  app.get(api.students.absenceHistory.path, isAuthenticated, async (req: any, res) => {
    const history = await storage.getStudentAbsenceHistory(Number(req.params.id));
    res.json(history);
  });

  app.get(api.students.missedCount.path, isAuthenticated, async (req: any, res) => {
    const data = await storage.getStudentsWithMissedCount(Number(req.params.classId));
    res.json(data);
  });

  app.post(api.students.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.students.create.input.extend({
        classId: z.coerce.number()
      }).parse(req.body);
      const student = await storage.createStudent(input);
      res.status(201).json(student);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.put(api.students.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.students.update.input.parse(req.body);
      const student = await storage.updateStudent(Number(req.params.id), input.name);
      res.json(student);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.delete(api.students.delete.path, isAuthenticated, async (req: any, res) => {
    const success = await storage.deleteStudent(Number(req.params.id));
    if (!success) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.status(204).send();
  });

  // Teachers
  app.get(api.teachers.list.path, isAuthenticated, async (req: any, res) => {
    const teachers = await storage.getTeachers();
    res.json(teachers);
  });

  app.get(api.teachers.assignedClasses.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const classes = await storage.getTeacherClasses(userId);
    res.json(classes);
  });

  app.post(api.teachers.assign.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.teachers.assign.input.extend({
        classId: z.coerce.number()
      }).parse(req.body);
      const assignment = await storage.assignTeacherToClass(input);
      res.status(201).json(assignment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.delete(api.teachers.removeAssignment.path, isAuthenticated, async (req: any, res) => {
    const success = await storage.removeTeacherAssignment(Number(req.params.id));
    if (!success) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    res.status(204).send();
  });

  // Attendance
  app.get(api.attendance.list.path, isAuthenticated, async (req: any, res) => {
    const classId = Number(req.params.classId);
    const date = req.query.date as string;
    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }
    const attendance = await storage.getAttendance(classId, date);
    res.json(attendance);
  });

  app.post(api.attendance.markBulk.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.attendance.markBulk.input.parse(req.body);
      const success = await storage.markBulkAttendance(userId, input);
      res.json({ success });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.patch(api.attendance.acknowledge.path, isAuthenticated, async (req: any, res) => {
    try {
      const attendance = await storage.acknowledgeAbsence(Number(req.params.id));
      res.json(attendance);
    } catch (err) {
      res.status(404).json({ message: "Attendance not found" });
    }
  });

  return httpServer;
}
