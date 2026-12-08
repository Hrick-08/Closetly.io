import assert from 'node:assert/strict';
import test from 'node:test';
import { dedupeProductResults } from '../src/utils/productResults.js';

test('deduplicates retailer listings across price changes and keeps other retailers', () => {
  const products = [
    {
      title: 'Mast & Harbour Men Striped Casual Pink, White Shirt',
      source: 'Flipkart',
      price: '₹677',
      link: 'https://shop.example/item-a?ref=one',
    },
    {
      title: ' mast & harbour men striped casual pink, white shirt ',
      source: 'FLIPKART',
      price: '677',
      link: 'https://shop.example/item-a?ref=two',
    },
    {
      title: 'Mast & Harbour Men Striped Casual Pink, White Shirt',
      source: 'Amazon',
      price: '₹677',
      link: 'https://shop.example/item-b',
    },
    {
      title: 'Mast & Harbour Men Striped Casual Pink, White Shirt',
      source: 'Flipkart',
      price: '₹700',
      link: 'https://shop.example/item-c',
    },
  ];

  assert.deepEqual(
    dedupeProductResults(products).map(({ source, price }) => [source, price]),
    [
      ['Flipkart', '₹677'],
      ['Amazon', '₹677'],
    ],
  );
});
