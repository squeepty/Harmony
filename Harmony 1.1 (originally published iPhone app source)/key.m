//
//  key.m
//

#import "key.h"

@implementation key
@synthesize name;

-(key*) init: (NSString*) inName  {
	[super init];
	name = inName;
	return self;
}
@end
