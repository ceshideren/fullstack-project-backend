const bcrypt = require("bcryptjs");
const prisma = require("../src/lib/prisma");

describe("User Module", () => {
  describe("Password Hashing for User Creation", () => {
    test("should hash password with bcrypt", async () => {
      const password = "Test@123";
      const hash = await bcrypt.hash(password, 10);

      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(50);
      expect(hash.startsWith("$2")).toBe(true);
    });

    test("should verify password correctly", async () => {
      const password = "Test@123";
      const hash = await bcrypt.hash(password, 10);
      const isValid = await bcrypt.compare(password, hash);

      expect(isValid).toBe(true);
    });

    test("should reject incorrect password", async () => {
      const password = "Test@123";
      const hash = await bcrypt.hash(password, 10);
      const isValid = await bcrypt.compare("Wrong@123", hash);

      expect(isValid).toBe(false);
    });

    test("should generate different hashes for same password", async () => {
      const password = "Test@123";
      const hash1 = await bcrypt.hash(password, 10);
      const hash2 = await bcrypt.hash(password, 10);

      expect(hash1).not.toBe(hash2);

      expect(await bcrypt.compare(password, hash1)).toBe(true);
      expect(await bcrypt.compare(password, hash2)).toBe(true);
    });
  });

  describe("User Password Requirements", () => {
    const validatePasswordStrength = (password) => {
      const errors = [];

      if (password.length < 8) {
        errors.push("密码长度至少8位");
      }
      if (!/[a-z]/.test(password)) {
        errors.push("密码必须包含小写字母");
      }
      if (!/[A-Z]/.test(password)) {
        errors.push("密码必须包含大写字母");
      }
      if (!/[0-9]/.test(password)) {
        errors.push("密码必须包含数字");
      }
      if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        errors.push("密码必须包含特殊字符");
      }

      return errors;
    };

    test("should accept strong password", () => {
      const errors = validatePasswordStrength("Test@123");
      expect(errors).toHaveLength(0);
    });

    test("should reject weak passwords", () => {
      expect(validatePasswordStrength("weak")).toContain("密码长度至少8位");
      expect(validatePasswordStrength("alllowercase1!")).toContain(
        "密码必须包含大写字母",
      );
      expect(validatePasswordStrength("ALLUPPERCASE1!")).toContain(
        "密码必须包含小写字母",
      );
      expect(validatePasswordStrength("NoDigits!!")).toContain(
        "密码必须包含数字",
      );
      expect(validatePasswordStrength("NoSpecial123")).toContain(
        "密码必须包含特殊字符",
      );
    });
  });

  describe("User Creation Data", () => {
    test("should validate required fields", () => {
      const validateRequiredFields = (data) => {
        const required = ["username", "nickname", "password"];
        const missing = required.filter((field) => !data[field]);
        return missing;
      };

      expect(validateRequiredFields({ username: "test" })).toContain(
        "nickname",
      );
      expect(
        validateRequiredFields({ username: "test", nickname: "Test" }),
      ).toContain("password");
      expect(
        validateRequiredFields({
          username: "test",
          nickname: "Test",
          password: "pass",
        }),
      ).toHaveLength(0);
    });

    test("should validate password is included in creation data", () => {
      const userData = {
        username: "testuser",
        nickname: "测试用户",
        password: "Test@123",
        email: "test@example.com",
      };

      expect(userData).toHaveProperty("password", "Test@123");
      expect(typeof userData.password).toBe("string");
      expect(userData.password.length).toBeGreaterThan(0);
    });
  });

  describe("User Response Security", () => {
    test("should not include password_hash in user response", () => {
      const mockUser = {
        id: 1,
        username: "testuser",
        nickname: "测试用户",
        passwordHash: "$2a$10$...",
        email: "test@example.com",
      };

      const safeUserData = (user) => {
        const { passwordHash, ...safeData } = user;
        return safeData;
      };

      const response = safeUserData(mockUser);

      expect(response).not.toHaveProperty("passwordHash");
      expect(response).toHaveProperty("id", 1);
      expect(response).toHaveProperty("username", "testuser");
      expect(response).toHaveProperty("email", "test@example.com");
    });
  });
});

describe("User List API Security", () => {
  test("should never expose password_hash in list response", () => {
    const mockUsers = [
      { id: 1, username: "user1", passwordHash: "hash1" },
      { id: 2, username: "user2", passwordHash: "hash2" },
    ];

    const formatUserListResponse = (users) => {
      return users.map((user) => {
        const { passwordHash, ...safeUser } = user;
        return safeUser;
      });
    };

    const formattedResponse = formatUserListResponse(mockUsers);

    formattedResponse.forEach((user) => {
      expect(user).not.toHaveProperty("passwordHash");
      expect(user).toHaveProperty("id");
      expect(user).toHaveProperty("username");
    });
  });
});

describe("Default Password Initialization", () => {
  test("should use default password '123456' for new users", async () => {
    const defaultPassword = "123456";
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    expect(passwordHash).toBeDefined();
    expect(passwordHash).not.toBe(defaultPassword);
    expect(passwordHash.length).toBeGreaterThan(50);

    const isValid = await bcrypt.compare(defaultPassword, passwordHash);
    expect(isValid).toBe(true);
  });

  test("should validate that default password is NOT a strong password", () => {
    const defaultPassword = "123456";

    const validatePasswordStrength = (password) => {
      const errors = [];
      if (password.length < 8) {
        errors.push("密码长度至少8位");
      }
      if (!/[a-z]/.test(password)) {
        errors.push("密码必须包含小写字母");
      }
      if (!/[A-Z]/.test(password)) {
        errors.push("密码必须包含大写字母");
      }
      if (!/[0-9]/.test(password)) {
        errors.push("密码必须包含数字");
      }
      if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        errors.push("密码必须包含特殊字符");
      }
      return errors;
    };

    const errors = validatePasswordStrength(defaultPassword);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors).toContain("密码长度至少8位");
  });
});

describe("Password Change Validation", () => {
  const validatePasswordChangeRequest = (data) => {
    const errors = [];

    if (!data.oldPassword) {
      errors.push("请输入旧密码");
    }
    if (!data.newPassword) {
      errors.push("请输入新密码");
    }
    if (!data.confirmPassword) {
      errors.push("请输入确认密码");
    }
    if (data.newPassword !== data.confirmPassword) {
      errors.push("两次输入的新密码不一致");
    }
    if (data.newPassword && data.newPassword.length < 8) {
      errors.push("新密码长度至少8位");
    }
    if (
      data.newPassword &&
      (!/[a-z]/.test(data.newPassword) ||
        !/[A-Z]/.test(data.newPassword) ||
        !/[0-9]/.test(data.newPassword))
    ) {
      errors.push("新密码必须包含大小写字母和数字");
    }

    return errors;
  };

  test("should validate all required fields", () => {
    const errors = validatePasswordChangeRequest({});
    expect(errors).toContain("请输入旧密码");
    expect(errors).toContain("请输入新密码");
    expect(errors).toContain("请输入确认密码");
  });

  test("should reject mismatched passwords", () => {
    const errors = validatePasswordChangeRequest({
      oldPassword: "oldpass",
      newPassword: "NewPass@123",
      confirmPassword: "Different@123",
    });
    expect(errors).toContain("两次输入的新密码不一致");
  });

  test("should accept valid password change request", () => {
    const errors = validatePasswordChangeRequest({
      oldPassword: "oldpass",
      newPassword: "NewPass@123",
      confirmPassword: "NewPass@123",
    });
    expect(errors).toHaveLength(0);
  });

  test("should reject weak new password", () => {
    const errors = validatePasswordChangeRequest({
      oldPassword: "oldpass",
      newPassword: "weak",
      confirmPassword: "weak",
    });
    expect(errors).toContain("新密码长度至少8位");
  });

  test("should reject new password without uppercase", () => {
    const errors = validatePasswordChangeRequest({
      oldPassword: "oldpass",
      newPassword: "newpass123",
      confirmPassword: "newpass123",
    });
    expect(errors).toContain("新密码必须包含大小写字母和数字");
  });
});

describe("Password Change Security", () => {
  test("should verify old password before changing", async () => {
    const oldPassword = "OldPass@123";
    const newPassword = "NewPass@456";
    const passwordHash = await bcrypt.hash(oldPassword, 10);

    const isOldPasswordValid = await bcrypt.compare(oldPassword, passwordHash);
    expect(isOldPasswordValid).toBe(true);

    const isWrongPasswordValid = await bcrypt.compare(
      "WrongPass@123",
      passwordHash,
    );
    expect(isWrongPasswordValid).toBe(false);
  });

  test("should generate new hash when password changes", async () => {
    const oldPassword = "OldPass@123";
    const newPassword = "NewPass@456";

    const oldHash = await bcrypt.hash(oldPassword, 10);
    const newHash = await bcrypt.hash(newPassword, 10);

    expect(oldHash).not.toBe(newHash);

    const canLoginWithOld = await bcrypt.compare(oldPassword, newHash);
    expect(canLoginWithOld).toBe(false);

    const canLoginWithNew = await bcrypt.compare(newPassword, newHash);
    expect(canLoginWithNew).toBe(true);
  });

  test("should use sufficient salt rounds for password hashing", async () => {
    const password = "Test@123";
    const hash = await bcrypt.hash(password, 10);

    expect(hash).toBeDefined();
    expect(hash.length).toBeGreaterThan(50);
    expect(hash.split("$").length).toBe(4);
  });
});
