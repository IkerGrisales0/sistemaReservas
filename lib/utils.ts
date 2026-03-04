export function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ');
}

export function generateTimeSlots(start: string = "12:00", end: string = "23:00"): string[] {
    const slots = [];
    const startDate = new Date(`2000-01-01T${start}`);
    const endDate = new Date(`2000-01-01T${end}`);

    if (endDate < startDate) {
        endDate.setDate(endDate.getDate() + 1);
    }

    let current = new Date(startDate);
    while (current <= endDate) {
        const hours = current.getHours().toString().padStart(2, '0');
        const minutes = current.getMinutes().toString().padStart(2, '0');
        slots.push(`${hours}:${minutes}`);
        current.setMinutes(current.getMinutes() + 30);
    }
    return slots;
}

export function translateError(error: string): string {
    const errorMap: { [key: string]: string } = {
        "Invalid login credentials": "Credenciales de acceso inválidas. Verifica tu correo y contraseña.",
        "User already registered": "El usuario ya está registrado.",
        "Password should be at least 6 characters": "La contraseña debe tener al menos 6 caracteres.",
        "Error signing up": "Error al registrarse.",
        "Error signing in": "Error al iniciar sesión.",
        "Email not confirmed": "Correo electrónico no confirmado.",
        "User not found": "Usuario no encontrado.",
        "Database error": "Error de base de datos.",
        "Network request failed": "Error de conexión. Verifica tu internet.",
        "Auth session missing!": "La sesión ha expirado o no existe.", 
        "Token has expired or is invalid": "Tu sesión ha caducado. Por favor inicia sesión de nuevo."
    };

    // Partial match if exact match not found
    if (!errorMap[error]) {
        if (error.includes("Invalid login credentials")) return errorMap["Invalid login credentials"];
        if (error.includes("User already registered")) return errorMap["User already registered"];
        if (error.includes("Password should be at least")) return errorMap["Password should be at least 6 characters"];
        if (error.includes("Email not confirmed")) return errorMap["Email not confirmed"];
    }

    return errorMap[error] || error;
}

