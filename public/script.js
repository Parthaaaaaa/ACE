document.addEventListener('DOMContentLoaded', () => {
    const studentRole = document.getElementById('studentRole');
    const teacherRole = document.getElementById('teacherRole');
    const studentFields = document.getElementById('studentFields');
    const teacherFields = document.getElementById('teacherFields');

    // Toggle student/teacher fields
    if (studentRole && teacherRole) {
        studentRole.addEventListener('change', () => {
            studentFields.style.display = 'block';
            teacherFields.style.display = 'none';
        });

        teacherRole.addEventListener('change', () => {
            studentFields.style.display = 'none';
            teacherFields.style.display = 'block';
        });
    }

    // =====================
    // ✅ Registration Submit
    // =====================
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const role = document.querySelector('input[name="role"]:checked').value;
            const formData = {
                email: document.getElementById('email').value,
                password: document.getElementById('password').value,
                full_name: document.getElementById('fullName').value,
                role
            };

            if (role === 'student') {
                formData.department = document.getElementById('department').value;
                formData.program = document.getElementById('program').value;
                formData.semester = document.getElementById('semester').value;
            } else {
                formData.department = document.getElementById('teacherDept').value;
                formData.designation = document.getElementById('designation').value || "Faculty";
            }

            console.log('Submitting:', formData);

            try {
                const response = await fetch('http://localhost:3000/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                let data;
                try {
                    data = await response.json();
                } catch (jsonErr) {
                    console.warn('Could not parse JSON response');
                    data = {};
                }

                if (response.ok) {
                    alert('Registration successful! Please login.');
                    window.location.href = 'index.html';
                } else {
                    alert(data.error || 'Registration failed');
                }
            } catch (error) {
                console.error('Fetch failed:', error);
                alert('Network error');
            }
        });
    }

    // =====================
    // ✅ Login Submit
    // =====================
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                email: document.getElementById('email').value,
                password: document.getElementById('password').value
            };

            try {
                const response = await fetch('http://localhost:3000/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const data = await response.json();
                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    if (data.role === 'student') {
                        window.location.href = 'student-dashboard.html';
                    } else {
                        window.location.href = 'teacher-dashboard.html';
                    }
                } else {
                    alert(data.error || 'Login failed');
                }
            } catch (error) {
                console.error('Login error:', error);
                alert('Network error');
            }
        });
    }
});
