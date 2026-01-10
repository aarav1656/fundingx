import { NextResponse } from 'next/server';

const EXTENDED_API = 'https://api.starknet.extended.exchange/api/v1';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const market = searchParams.get('market');

  if (!market) {
    return NextResponse.json({ error: 'Market parameter required' }, { status: 400 });
  }

  try {
    const response = await fetch(`${EXTENDED_API}/info/markets/${market}/stats`, {
      headers: {
        'User-Agent': 'FundingX/1.0',
        'Accept': 'application/json',
      },
      next: { revalidate: 30 }, // Cache for 30 seconds
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Extended API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Extended API fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch market data' },
      { status: 500 }
    );
  }
}
