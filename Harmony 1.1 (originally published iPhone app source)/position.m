//
//  position.m
//

#import "position.h"


@implementation position

-(position*) init: (NSString*) inName andOffsets: (NSArray*) inOffsets andBase: (NSString*) inBase {
	[super init];
	name = inName;
	offsets = inOffsets;
	base = inBase;
	return self;
}

@end
