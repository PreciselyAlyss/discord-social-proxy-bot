/**
 * Simple test script to validate LinkProcessor functionality
 * Run with: node test.js
 */

const LinkProcessor = require('./linkProcessor');

console.log('🧪 Testing Discord Social Media Proxy Bot Link Processor\n');

const processor = new LinkProcessor();

// Test cases
const testCases = [
    {
        name: 'TikTok URL',
        input: 'Check out this video: https://tiktok.com/@user/video/1234567890',
        expected: 'vxtiktok.com'
    },
    {
        name: 'Twitter URL',
        input: 'Breaking news: https://twitter.com/user/status/1234567890',
        expected: 'vxtwitter.com'
    },
    {
        name: 'X.com URL',
        input: 'Latest update: https://x.com/user/status/1234567890',
        expected: 'vxtwitter.com'
    },
    {
        name: 'Instagram URL',
        input: 'Amazing photo: https://instagram.com/p/ABC123/',
        expected: 'ddinstagram.com'
    },
    {
        name: 'Reddit URL',
        input: 'Interesting discussion: https://reddit.com/r/programming/comments/abc123/',
        expected: 'rxddit.com'
    },
    {
        name: 'Multiple URLs',
        input: 'Check these out: https://tiktok.com/@user/video/123 and https://twitter.com/user/status/456',
        expected: ['vxtiktok.com', 'vxtwitter.com']
    },
    {
        name: 'No social media URLs',
        input: 'Visit my website: https://example.com',
        expected: null
    },
    {
        name: 'Mixed URLs',
        input: 'Social: https://tiktok.com/@user/video/123 and regular: https://google.com',
        expected: 'vxtiktok.com'
    }
];

console.log('📊 Platform Statistics:');
console.log(processor.getStats());
console.log('\n🔍 Running Tests:\n');

let passed = 0;
let failed = 0;

testCases.forEach((testCase, index) => {
    console.log(`Test ${index + 1}: ${testCase.name}`);
    console.log(`Input: ${testCase.input}`);
    
    const result = processor.processMessage(testCase.input);
    
    if (result.hasConversions) {
        console.log(`✅ Found ${result.convertedCount} conversion(s):`);
        result.conversions.forEach(conv => {
            console.log(`   ${conv.original} → ${conv.converted}`);
        });
        
        // Validate expected results
        if (Array.isArray(testCase.expected)) {
            const allExpectedFound = testCase.expected.every(expected => 
                result.conversions.some(conv => conv.converted.includes(expected))
            );
            if (allExpectedFound) {
                console.log('✅ Test PASSED');
                passed++;
            } else {
                console.log('❌ Test FAILED - Expected domains not found');
                failed++;
            }
        } else if (testCase.expected) {
            const expectedFound = result.conversions.some(conv => 
                conv.converted.includes(testCase.expected)
            );
            if (expectedFound) {
                console.log('✅ Test PASSED');
                passed++;
            } else {
                console.log('❌ Test FAILED - Expected domain not found');
                failed++;
            }
        } else {
            console.log('❌ Test FAILED - Expected no conversions');
            failed++;
        }
    } else {
        console.log('ℹ️  No conversions found');
        if (testCase.expected === null) {
            console.log('✅ Test PASSED');
            passed++;
        } else {
            console.log('❌ Test FAILED - Expected conversions');
            failed++;
        }
    }
    
    console.log('');
});

console.log('📈 Test Results:');
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log(`📊 Total: ${testCases.length}`);

if (failed === 0) {
    console.log('\n🎉 All tests passed! The LinkProcessor is working correctly.');
} else {
    console.log('\n⚠️  Some tests failed. Please review the implementation.');
}

// Test URL extraction
console.log('\n🔗 URL Extraction Test:');
const testMessage = 'Multiple links: https://tiktok.com/@test/video/123 and https://twitter.com/user/status/456 plus https://example.com';
const extractedUrls = processor.extractUrls(testMessage);
console.log(`Extracted URLs: ${extractedUrls.join(', ')}`);

// Test platform detection
console.log('\n🌐 Platform Detection Test:');
const testUrls = [
    'https://tiktok.com/@user/video/123',
    'https://twitter.com/user/status/456',
    'https://example.com'
];

testUrls.forEach(url => {
    const platform = processor.getSupportedPlatform(url);
    console.log(`${url} → ${platform ? platform.name : 'Not supported'}`);
});

console.log('\n✨ Test complete!');
