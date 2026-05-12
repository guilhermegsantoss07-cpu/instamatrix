exports.handler = async (event) => {
const { code, error } = event.queryStringParameters || {};

const APP_ID = process.env.INSTAGRAM_APP_ID;
const APP_SECRET = process.env.INSTAGRAM_APP_SECRET;
const REDIRECT = process.env.INSTAGRAM_REDIRECT_URI;

if (error) {
return {
statusCode: 302,
headers: { Location: `/?ig_error=${encodeURIComponent(error)}` }
};
}

if (!code) {
return {
statusCode: 302,
headers: { Location: `/?ig_error=Código não recebido` }
};
}

try {
const tokenRes = await fetch('https://api.instagram.com/oauth/access_token', {
method: 'POST',
headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
body: new URLSearchParams({
client_id: APP_ID,
client_secret: APP_SECRET,
grant_type: 'authorization_code',
redirect_uri: REDIRECT,
code: code
})
});

const tokenData = await tokenRes.json();

if (tokenData.error) throw new Error(tokenData.error_message || tokenData.error);

const shortToken = tokenData.access_token;
const userId = tokenData.user_id;

// Long-lived token (60 dias)
const longRes = await fetch(
`https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${APP_SECRET}&access_token=${shortToken}`
);
const longData = await longRes.json();
const longToken = longData.access_token || shortToken;

// Redireciona de volta pro index.html com os dados
const params = new URLSearchParams({
success: 'true',
ig_token: longToken,
ig_id: userId,
ig_username: tokenData.username || ''
});

return {
statusCode: 302,
headers: { Location: `/?${params.toString()}` },
body: ''
};

} catch (err) {
console.error(err);
return {
statusCode: 302,
headers: { Location: `/?ig_error=${encodeURIComponent(err.message)}` },
body: ''
};
}
};
