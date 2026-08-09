const http = require('http');

const userData = JSON.stringify({
    username: 'testuser123',
    password: 'password123',
    email: 'test@example.com',
    role: 'USER'
});

const req = http.request({
    hostname: 'localhost',
    port: 8081,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': userData.length
    }
}, res => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        const token = JSON.parse(data).token;
        if (!token) {
            console.log('Register failed:', data);
            return;
        }
        
        console.log('Register successful, fetching summary...');
        const sumReq = http.request({
            hostname: 'localhost',
            port: 8081,
            path: '/api/analytics/summary',
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        }, sumRes => {
            let sumData = '';
            sumRes.on('data', chunk => sumData += chunk);
            sumRes.on('end', () => {
                console.log('Summary status:', sumRes.statusCode);
                console.log('Summary response:', sumData);
            });
        });
        sumReq.end();
    });
});
req.write(userData);
req.end();
