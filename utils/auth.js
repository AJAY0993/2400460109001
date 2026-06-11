let accessTokenJson = null;

async function getAccessToken() {
    const payload = {
        email: process.env.EMAIL,
        name: process.env.NAME,
        rollNo: process.env.ROLLNO,
        accessCode: process.env.ACCESS_CODE,
        clientID: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET
    };

    const currentTime = Math.floor(Date.now() / 1000);
    if (accessTokenJson && accessTokenJson.expires_in <= currentTime) return accessTokenJson.access_token;

    if(accessTokenJson.expires_in > Date.now()) return accessTokenJson.access_token;

    try {
        const response = await fetch(process.env.ROOT_URL + '/evaluation-service/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            const data = await response.json();
            accessTokenJson = data;
            return accessTokenJson.access_token;
        } else {
            console.error('[LOGING] Failed to authenticate:', await response.text());
        }
    } catch (error) {
        console.error('[LOGING] Authentication Error:', error.message);
    }
}

module.exports = {getAccessToken}