//
//  position.h
//

#import <Foundation/NSArray.h>
#import <Foundation/NSString.h>

@interface position : NSObject {
	NSString *name;
	NSArray *offsets;
	NSString *base;
}

-(position*) init: (NSString*) inName andOffsets: (NSArray*) inOffsets andBase: (NSString*) inBase;

@end
