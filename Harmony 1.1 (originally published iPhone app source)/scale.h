//
//  scale.h
//

#import <Foundation/NSArray.h>
#import <Foundation/NSString.h>

@interface scale : NSObject {
	NSString *name;	
	NSString *description;
	NSArray  *notes;
}

-(scale*) init: (NSString*) inName andDescription: (NSString*) inDescription andNotes: (NSArray*) inNotes;
@property (assign) NSString* name;
@property (assign) NSArray* notes;
@property (assign) NSString* description;

@end
