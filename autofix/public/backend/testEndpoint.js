console.log('Testing /api/cars endpoint...');

const testEndpoint = async () => {
  try {
    const res = await fetch('http://localhost:5000/api/cars');
    console.log('Status:', res.status);
    
    const data = await res.text();
    
    if (res.status === 200) {
      const parsed = JSON.parse(data);
      console.log('✅ Success! Found', parsed.length, 'cars');
      console.log('First car:', JSON.stringify(parsed[0], null, 2));
    } else {
      console.log('❌ Error. Response:', data.substring(0, 300));
    }
  } catch (error) {
    console.error('❌ Request failed:', error.message);
  }
};

await testEndpoint();
