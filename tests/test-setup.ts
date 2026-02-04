import '@testing-library/jest-dom';
import React from 'react';
import { TextEncoder, TextDecoder } from 'util';

global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as typeof global.TextDecoder;

// Polyfill Request for loader/action tests (jsdom does not provide it)
if (typeof global.Request === 'undefined') {
  try {
    const nodeFetch = require('node-fetch');
    if (nodeFetch.Request) {
      global.Request = nodeFetch.Request as typeof global.Request;
    }
  } catch {
    // Skip if node-fetch unavailable
  }
}

// Mock react-router Link component
jest.mock('react-router', () => ({
  Link: ({ to, children, className, id, ...props }: any) => (
    React.createElement('a', { href: to, className, ...props }, children)
  ),
}));

// Mock Shopify Hydrogen Image component
jest.mock('@shopify/hydrogen', () => ({
  Image: ({ src, alt, className, width, height, ...props }: any) => (
    React.createElement('img', { 
      src, 
      alt, 
      className, 
      width, 
      height, 
      ...props 
    })
  ),
}));
